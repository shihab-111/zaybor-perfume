import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/error.js';


const shippingFor = (itemsTotal, zone) => {
  const inside = Number(process.env.SHIPPING_INSIDE_DHAKA || 60);
  const outside = Number(process.env.SHIPPING_OUTSIDE_DHAKA || 140);
  const free = Number(process.env.FREE_SHIPPING_OVER || 2000);
  if (itemsTotal >= free) return 0;
  return zone === 'outside_dhaka' ? outside : inside;
};

// POST /api/orders
export const placeOrder = asyncHandler(async (req, res) => {
    const { shippingAddress, paymentMethod = 'cod', note, items: guestItems, deliveryZone = 'inside_dhaka' } = req.body;
  if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.line1 || !shippingAddress?.city) {
    res.status(400);
    throw new Error('Add a delivery name, phone, address and city.');
  }

  let cartLines;
  if (req.user) {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) { res.status(400); throw new Error('Your cart is empty.'); }
    cartLines = cart.items.map((line) => ({ productId: line.product._id, qty: line.qty }));
  } else {
    if (!Array.isArray(guestItems) || guestItems.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty.');
    }
    cartLines = guestItems.map((i) => ({ productId: i.product, qty: i.qty }));
  }

  const build = async (session) => {
    const opts = session ? { session } : {};
    const items = [];
    const reserved = [];
    let itemsTotal = 0;

    try {
      for (const line of cartLines) {
        const product = await Product.findOneAndUpdate(
          { _id: line.productId, isActive: true, stock: { $gte: line.qty } },
          { $inc: { stock: -line.qty, sold: line.qty } },
          { new: true, ...opts }
        );
        if (!product) {
          const current = await Product.findById(line.productId);
          throw new Error(
            !current || !current.isActive
              ? 'One of the items is no longer available.'
              : `${current.name}: only ${current.stock} left in stock.`
          );
        }
        reserved.push({ id: product._id, qty: line.qty });
        items.push({ product: product._id, name: product.name, image: product.images?.[0] || '', price: product.price, qty: line.qty });
        itemsTotal += product.price * line.qty;
      }

            const shippingFee = shippingFor(itemsTotal, deliveryZone);
      const [created] = await Order.create(
        [{
          user: req.user?._id,
          items,
          shippingAddress,
          deliveryZone,
          paymentMethod,
          note,
          itemsTotal,
          shippingFee,
          grandTotal: itemsTotal + shippingFee,
          status: 'pending',
          history: [{ status: 'pending', by: req.user?.name || shippingAddress.fullName, note: 'Order placed' }]
        }],
        opts
      );
      if (req.user) await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, opts);
      return created;
    } catch (err) {
      if (!session) {
        for (const r of reserved) {
          await Product.findByIdAndUpdate(r.id, { $inc: { stock: r.qty, sold: -r.qty } });
        }
      }
      throw err;
    }
  };

  let order;
  let session;
  try {
    session = await mongoose.startSession();
    await session.withTransaction(async () => { order = await build(session); });
  } catch (err) {
    const noReplicaSet = /Transaction numbers|replica set|Transactions are not supported/i.test(err.message || '');
    if (!noReplicaSet) {
      res.status(400);
      throw err;
    }
    try {
      order = await build(null);
    } catch (inner) {
      res.status(400);
      throw inner;
    }
  } finally {
    if (session) await session.endSession();
  }

  res.status(201).json({ success: true, order });
});

// GET /api/orders/mine
export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) { res.status(404); throw new Error('That order does not exist.'); }
  const owns = String(order.user?._id) === String(req.user._id);
  if (!owns && req.user.role !== 'admin') { res.status(403); throw new Error('You cannot view this order.'); }
  res.json({ success: true, order });
});

// PUT /api/orders/:id/cancel  (customer, only while pending/accepted)
export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('That order does not exist.'); }
  if (String(order.user) !== String(req.user._id)) { res.status(403); throw new Error('You cannot change this order.'); }
  if (!['pending', 'accepted'].includes(order.status)) {
    res.status(400);
    throw new Error('This order has already shipped and can no longer be cancelled.');
  }
  await restock(order);
  order.status = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.history.push({ status: 'cancelled', by: req.user.name, note: order.cancelReason });
  await order.save();
  res.json({ success: true, order });
});

const restock = async (order) => {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty, sold: -item.qty } });
  }
};

// ---------- admin ----------

// GET /api/orders  (admin)
export const listOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 15);
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  if (req.query.q) filter.orderNumber = { $regex: req.query.q, $options: 'i' };

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email phone').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter)
  ]);
  res.json({ success: true, orders, page, pages: Math.ceil(total / limit), total });
});

// PUT /api/orders/:id/status (admin)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!ORDER_STATUSES.includes(status)) { res.status(400); throw new Error('That status is not valid.'); }
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('That order does not exist.'); }
  if (order.status === status) return res.json({ success: true, order });

  if (status === 'cancelled' && order.status !== 'cancelled') {
    await restock(order);
    order.cancelReason = note || 'Cancelled by store';
  }
  if (order.status === 'cancelled' && status !== 'cancelled') {
    res.status(400);
    throw new Error('A cancelled order cannot be reopened. Ask the customer to order again.');
  }
  if (status === 'delivered') {
    order.isPaid = true;
    order.paidAt = order.paidAt || new Date();
  }
  order.status = status;
  order.history.push({ status, by: req.user.name, note });
  await order.save();
  res.json({ success: true, order });
});

// PUT /api/orders/:id/payment (admin)
export const markPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('That order does not exist.'); }
  order.isPaid = !order.isPaid;
  order.paidAt = order.isPaid ? new Date() : undefined;
  order.paymentRef = req.body.paymentRef || order.paymentRef;
  order.history.push({ status: order.status, by: req.user.name, note: order.isPaid ? 'Marked paid' : 'Marked unpaid' });
  await order.save();
  res.json({ success: true, order });
});

// GET /api/orders/stats/overview (admin)
export const dashboardStats = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);
  const [totals, byStatus, revenueSeries, recent, lowStock, customers] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$grandTotal' }, orders: { $sum: 1 } } }
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$grandTotal' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
    Product.find({ isActive: true, stock: { $lte: 5 } }).select('name stock images price').sort({ stock: 1 }).limit(6),
    User.countDocuments({ role: 'user' })
  ]);

  res.json({
    success: true,
    stats: {
      revenue: totals[0]?.revenue || 0,
      orders: totals[0]?.orders || 0,
      customers,
      products: await Product.countDocuments(),
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
      revenueSeries,
      recent,
      lowStock
    }
  });
});
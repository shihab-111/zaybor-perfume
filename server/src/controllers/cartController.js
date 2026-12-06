import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../middleware/error.js';

const loadCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate('items.product', 'name slug price comparePrice images stock unit isActive');
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

const shape = (cart) => {
  const items = cart.items
    .filter((i) => i.product && i.product.isActive)
    .map((i) => ({
      product: i.product._id,
      name: i.product.name,
      slug: i.product.slug,
      price: i.product.price,
      comparePrice: i.product.comparePrice,
      image: i.product.images?.[0] || '',
      stock: i.product.stock,
      unit: i.product.unit,
      qty: Math.min(i.qty, i.product.stock || i.qty)
    }));
  return { items, itemsTotal: items.reduce((s, i) => s + i.price * i.qty, 0) };
};

export const getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, cart: shape(await loadCart(req.user._id)) });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) { res.status(404); throw new Error('That product is unavailable.'); }
  const cart = await Cart.findOne({ user: req.user._id }) || await Cart.create({ user: req.user._id, items: [] });
  const line = cart.items.find((i) => String(i.product) === String(productId));
  const nextQty = (line ? line.qty : 0) + Number(qty);
  if (nextQty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} left in stock.`);
  }
  if (line) line.qty = nextQty;
  else cart.items.push({ product: productId, qty: Number(qty) });
  await cart.save();
  res.json({ success: true, cart: shape(await loadCart(req.user._id)) });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { qty } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) { res.status(404); throw new Error('Your cart is empty.'); }
  const line = cart.items.find((i) => String(i.product) === req.params.productId);
  if (!line) { res.status(404); throw new Error('That item is not in your cart.'); }
  if (Number(qty) < 1) cart.items = cart.items.filter((i) => String(i.product) !== req.params.productId);
  else {
    const product = await Product.findById(req.params.productId);
    if (Number(qty) > product.stock) { res.status(400); throw new Error(`Only ${product.stock} left in stock.`); }
    line.qty = Number(qty);
  }
  await cart.save();
  res.json({ success: true, cart: shape(await loadCart(req.user._id)) });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => String(i.product) !== req.params.productId);
    await cart.save();
  }
  res.json({ success: true, cart: shape(await loadCart(req.user._id)) });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ success: true, cart: { items: [], itemsTotal: 0 } });
});

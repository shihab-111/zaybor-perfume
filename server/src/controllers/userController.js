import User from '../models/User.js';
import Order from '../models/Order.js';
import { asyncHandler } from '../middleware/error.js';
import { publicUser } from '../utils/token.js';

// GET /api/users (admin)
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const filter = {};
  if (req.query.q) filter.$or = [
    { name: { $regex: req.query.q, $options: 'i' } },
    { email: { $regex: req.query.q, $options: 'i' } }
  ];
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter)
  ]);
  const spend = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$grandTotal' } } }
  ]);
  const map = Object.fromEntries(spend.map((s) => [String(s._id), s]));
  res.json({
    success: true,
    page,
    pages: Math.ceil(total / limit),
    total,
    users: users.map((u) => ({
      ...publicUser(u),
      isBlocked: u.isBlocked,
      orders: map[String(u._id)]?.orders || 0,
      spent: map[String(u._id)]?.spent || 0
    }))
  });
});

// GET /api/users/:id (admin)
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('That customer does not exist.'); }
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });
  res.json({ success: true, user: { ...publicUser(user), isBlocked: user.isBlocked }, orders });
});

// PUT /api/users/:id/block (admin)
export const toggleBlock = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('That customer does not exist.'); }
  if (user.role === 'admin') { res.status(400); throw new Error('You cannot suspend an admin account.'); }
  user.isBlocked = !user.isBlocked;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, isBlocked: user.isBlocked });
});

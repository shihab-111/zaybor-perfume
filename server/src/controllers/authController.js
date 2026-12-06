import User from '../models/User.js';
import Cart from '../models/Cart.js';
import { asyncHandler } from '../middleware/error.js';
import { signToken, sendTokenCookie, publicUser } from '../utils/token.js';

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await User.findOne({ email: email.toLowerCase() })) {
    res.status(409);
    throw new Error('An account already uses that email. Sign in instead.');
  }
  const user = await User.create({ name, email, password, phone });
  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.status(201).json({ success: true, token, user: publicUser(user) });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Email or password is incorrect.');
  }
  if (user.isBlocked) {
    res.status(403);
    throw new Error('This account is suspended. Contact support.');
  }
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  const token = signToken(user._id);
  sendTokenCookie(res, token);
  res.json({ success: true, token, user: publicUser(user) });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ success: true, message: 'Signed out.' });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

// PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, phone, email, currentPassword, newPassword } = req.body;
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (email && email.toLowerCase() !== user.email) {
    if (await User.findOne({ email: email.toLowerCase() })) {
      res.status(409);
      throw new Error('That email is already in use.');
    }
    user.email = email.toLowerCase();
  }
  if (newPassword) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      res.status(400);
      throw new Error('Your current password is incorrect.');
    }
    if (newPassword.length < 8) {
      res.status(400);
      throw new Error('New password must be at least 8 characters.');
    }
    user.password = newPassword;
  }
  await user.save();
  res.json({ success: true, user: publicUser(user) });
});

// POST /api/auth/addresses
export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = req.body;
  if (addr.isDefault) user.addresses.forEach((a) => (a.isDefault = false));
  if (user.addresses.length === 0) addr.isDefault = true;
  user.addresses.push(addr);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

// DELETE /api/auth/addresses/:id
export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.id);
  await user.save();
  res.json({ success: true, addresses: user.addresses });
});

// Merge a guest cart saved in the browser into the account cart
export const mergeGuestCart = asyncHandler(async (req, res) => {
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  incoming.forEach(({ product, qty }) => {
    const found = cart.items.find((i) => String(i.product) === String(product));
    if (found) found.qty = Math.max(found.qty, Number(qty) || 1);
    else cart.items.push({ product, qty: Number(qty) || 1 });
  });
  await cart.save();
  res.json({ success: true, message: 'Cart merged.' });
});

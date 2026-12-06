import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from './error.js';
import { getJwtSecret } from '../utils/token.js';

const readToken = (req) => {
  if (req.cookies?.token) return req.cookies.token;
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
};

export const protect = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    res.status(401);
    throw new Error('Sign in to continue.');
  }
  const decoded = jwt.verify(token, getJwtSecret());
  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error('This account no longer exists.');
  }
  if (user.isBlocked) {
    res.status(403);
    throw new Error('This account is suspended. Contact support.');
  }
  req.user = user;
  next();
});

export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    res.status(403);
    return next(new Error('Admin access only.'));
  }
  next();
};

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = await User.findById(decoded.id);
  } catch { /* ignore, treat as guest */ }
  next();
});

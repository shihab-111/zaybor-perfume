import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';

import { connectDB, isDbConnected } from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';
import { createMemoryRouter } from './utils/memoryStore.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import bannerRoutes from './routes/bannerRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);

const origins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((s) => s.trim())
  : true;
app.use(cors({ origin: origins, credentials: true }));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
app.use(compression({ threshold: 1024 }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Slow down a moment, then try again.' }
}));

// Only used when images save to local disk. Serverless hosts have a read-only
// filesystem, so failing to create this folder must never take the server down.
const uploadsDir = path.resolve(__dirname, '../uploads');
try {
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  app.use('/uploads', express.static(uploadsDir, { maxAge: '30d' }));
} catch {
  console.warn('Local uploads folder unavailable (read-only filesystem). Images will use Cloudinary.');
}

app.get('/api/health', (req, res) =>
  res.json({ success: true, service: 'arcane-mart-api', db: isDbConnected() ? 'connected' : 'memory', time: new Date().toISOString() })
);
app.get('/api/config', (req, res) =>
  res.json({
    success: true,
    currency: process.env.CURRENCY || 'BDT',
    shippingFlat: Number(process.env.SHIPPING_FLAT || 60),
    freeShippingOver: Number(process.env.FREE_SHIPPING_OVER || 2000)
  })
);

const memoryRouter = createMemoryRouter();
app.use('/api', (req, res, next) => {
  if (!isDbConnected()) return memoryRouter(req, res, next);
  return next();
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

// Serve static files from root public/ (e.g. uploaded media in /assets/aistudio)
const rootPublic = path.resolve(__dirname, '../../public');
if (fs.existsSync(rootPublic)) {
  app.use(express.static(rootPublic, { maxAge: '7d' }));
}

// Serve the built React app (single-host deployment) with immutable caching on hashed assets
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use('/assets', express.static(path.join(clientDist, 'assets'), {
    maxAge: '1y',
    immutable: true,
    setHeaders(res, filePath) {
      if (filePath.endsWith('.mp4')) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      }
    }
  }));
  app.use(express.static(clientDist, {
    maxAge: '7d',
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    }
  }));
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use((err, req, res, next) => {
  if (err.name === 'MongooseError' || err.name === 'MongoNetworkError' || (err.message && err.message.includes('buffering timed out'))) {
    console.warn('[AI Studio] Database offline — returning mock empty response');
    if (req.method === 'GET') {
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({ success: false, message: 'Service temporarily unavailable (database offline)' });
  }
  return errorHandler(err, req, res, next);
});

export default app;

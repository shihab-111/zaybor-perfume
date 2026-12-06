import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Images are stored one of two ways:
 *   - Cloudinary, when CLOUDINARY_CLOUD_NAME is set. Required on hosts with a
 *     temporary filesystem (Vercel, Render free, most containers), where local
 *     files disappear on every redeploy.
 *   - The local uploads/ folder otherwise, which is what you want in development.
 */
// Checked when a request arrives, not at import time, so a .env file loaded
// after the imports is still respected.
export const usingCloud = () => Boolean(process.env.CLOUDINARY_CLOUD_NAME);

let cloudReady = false;
const configureCloud = () => {
  if (cloudReady) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  cloudReady = true;
};

const uploadDir = path.resolve(__dirname, '../../uploads');
const ensureUploadDir = () => {
  try {
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    return true;
  } catch {
    return false; // read-only filesystem, e.g. Vercel
  }
};

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!ensureUploadDir()) return cb(new Error('Image storage is not configured. Add your Cloudinary keys.'));
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  }
});

const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'];

// memoryStorage when Cloudinary is configured, disk otherwise. Resolved per request.
const storage = {
  _handleFile(req, file, cb) {
    const engine = usingCloud() ? memory : diskStorage;
    return engine._handleFile(req, file, cb);
  },
  _removeFile(req, file, cb) {
    const engine = usingCloud() ? memory : diskStorage;
    return engine._removeFile(req, file, cb);
  }
};
const memory = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    const ok = allowed.includes(path.extname(file.originalname).toLowerCase()) && file.mimetype.startsWith('image/');
    if (!ok) return cb(new Error('Only JPG, PNG, WEBP, AVIF or GIF images up to 5MB are allowed.'));
    cb(null, true);
  }
});

const toCloud = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'arcane-mart', resource_type: 'image', transformation: [{ width: 1400, crop: 'limit', quality: 'auto' }] },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });

/**
 * Runs after multer. Puts a final public URL on every uploaded file as `publicUrl`,
 * so controllers never care which storage is in use.
 */
export const processUploads = async (req, res, next) => {
  try {
    const files = [...(req.files || []), ...(req.file ? [req.file] : [])];
    for (const file of files) {
      if (usingCloud()) configureCloud();
      file.publicUrl = usingCloud()
        ? await toCloud(file.buffer)
        : `${process.env.SERVER_URL || `${req.protocol}://${req.get('host')}`}/uploads/${file.filename}`;
    }
    next();
  } catch (err) {
    next(new Error('The image could not be uploaded. Try again, or use a smaller file.'));
  }
};

export const removeUploaded = async (url = '') => {
  try {
    if (!url) return;
    if (url.includes('res.cloudinary.com')) {
      configureCloud();
      const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
      if (match) await cloudinary.uploader.destroy(match[1]);
      return;
    }
    const name = url.split('/uploads/')[1];
    if (!name) return;
    const p = path.join(uploadDir, path.basename(name));
    if (fs.existsSync(p)) fs.unlinkSync(p);
  } catch { /* deleting an old image is never worth failing the request */ }
};

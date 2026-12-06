/**
 * Serverless entry point for Vercel.
 * Vercel starts a fresh function per request, so the database connection is
 * cached on globalThis and reused across warm invocations.
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from '../src/app.js';

dotenv.config();

let cached = globalThis.__arcaneMongo;
if (!cached) cached = globalThis.__arcaneMongo = { conn: null, promise: null };

const connect = async () => {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 5
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
};

export default async function handler(req, res) {
  try {
    await connect();
  } catch (err) {
    return res.status(503).json({ success: false, message: 'The database is unreachable. Check MONGO_URI and your Atlas network access list.' });
  }
  return app(req, res);
}

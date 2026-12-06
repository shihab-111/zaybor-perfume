import mongoose from 'mongoose';

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

let dbConnected = false;

export const isDbConnected = () => dbConnected && mongoose.connection.readyState === 1;

export const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    dbConnected = true;
    return cached.conn;
  }

  mongoose.set('bufferCommands', false);
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('[AI Studio] MONGO_URI not configured — running with in-memory store.');
    dbConnected = false;
    return null;
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 3000 })
      .then((conn) => {
        dbConnected = true;
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((err) => {
        dbConnected = false;
        cached.promise = null;
        console.warn('[AI Studio] MongoDB not connected — running with in-memory store:', err.message);
        return null;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.DEFAULT_APP_PORT) || 3000;

const startServer = () => {
  app.listen(PORT, '0.0.0.0', () =>
    console.log(`Arcane Mart API running on http://0.0.0.0:${PORT} (${process.env.NODE_ENV || 'development'})`)
  );
};

connectDB()
  .then(startServer)
  .catch((err) => {
    console.warn('Database startup warning:', err.message);
    startServer();
  });

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

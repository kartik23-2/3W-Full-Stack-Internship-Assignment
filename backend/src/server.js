import 'dotenv/config';
import app from './app.js';
import { configureCloudinary } from './config/cloudinary.js';
import { connectDB, disconnectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }

    const cloudinaryEnabled = configureCloudinary();
    console.log(
      `[media] Image storage: ${cloudinaryEnabled ? 'Cloudinary CDN' : 'URL / inline base64 fallback'}`
    );

    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`[server] Listening on http://localhost:${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`[server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[startup] Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

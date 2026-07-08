import 'dotenv/config';
import app from './app';
import { connectDB, disconnectDB } from './config/database';

const PORT = Number(process.env.PORT) || 5000;

let server: ReturnType<typeof app.listen> | null = null;
let isShuttingDown = false;

const shutdown = async (signal: string): Promise<void> => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`\n${signal} received. Shutting down server...`);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    }

    await disconnectDB();

    console.log('✅ Server stopped.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error while shutting down:', err);
    process.exit(1);
  }
};

async function startServer(): Promise<void> {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });

    server.on('error', async (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use.`);
        console.error(
          'Another process is using this port. Please stop it and try again.'
        );
      } else {
        console.error('❌ Server Error:', err);
      }

      await disconnectDB();
      process.exit(1);
    });

    process.once('SIGINT', () => void shutdown('SIGINT'));
    process.once('SIGTERM', () => void shutdown('SIGTERM'));
    process.once('SIGBREAK', () => void shutdown('SIGBREAK'));

    // Hỗ trợ ts-node-dev / nodemon restart
    process.once('SIGUSR2', async () => {
      await shutdown('SIGUSR2');
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
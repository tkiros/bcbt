import { db } from './services/databaseService';
import { connectToPumpPortal } from './services/pumpPortalService';
import { startMarketDataPoller } from './jobs/marketDataPoller';
import { startPruningJob } from './jobs/pruningJob';
import { startSignalConsumer } from './services/signalConsumerService';
import { startApiServer } from './api/server';

const main = async () => {
  console.log('Initializing Solana Trading Bot API service...');
  try {
    await db.query('SELECT NOW()');
    console.log('Database connection successful.');
  } catch (error) {
    console.error('Failed to connect to the database. Exiting.', error);
    process.exit(1);
  }

  startApiServer();
  connectToPumpPortal();
  startMarketDataPoller();
  startPruningJob();
  startSignalConsumer();

  console.log('All services initialized. Bot is running.');
};

main().catch((error) => {
  console.error('An unhandled error occurred during service startup:', error);
  process.exit(1);
});

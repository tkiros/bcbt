import { db } from './databaseService';
import { executeSignal } from './tradeExecutionService';

const POLLING_INTERVAL_MS = 1000;
const TRADE_SIZE_SOL = 0.05;

const processSignal = async (signal: any) => {
  await db.query("UPDATE signals SET status = 'processing' WHERE id = $1", [signal.id]);
  try {
    const txid = await executeSignal(signal);
    if (txid) {
      if (signal.signal_type === 'ENTRY') {
        const createPositionQuery = `
          INSERT INTO positions (token_mint, status, size_sol, entry_price, entry_timestamp, entry_tx_hash)
          VALUES ($1, 'open', $2, $3, NOW(), $4);
        `;
        await db.query(createPositionQuery, [signal.token_mint, TRADE_SIZE_SOL, signal.price_at_signal, txid]);
      }
      await db.query("UPDATE signals SET status = 'processed' WHERE id = $1", [signal.id]);
    } else {
      throw new Error(`Trade execution returned no transaction ID.`);
    }
  } catch (error) {
    await db.query("UPDATE signals SET status = 'failed' WHERE id = $1", [signal.id]);
  }
};

const pollForSignals = async () => {
  try {
    const { rows: pendingSignals } = await db.query(
      "SELECT * FROM signals WHERE status = 'pending' ORDER BY created_at ASC"
    );
    for (const signal of pendingSignals) {
      await processSignal(signal);
    }
  } catch (error) {
    console.error('Error during signal polling:', error);
  }
};

export const startSignalConsumer = () => {
  setInterval(pollForSignals, POLLING_INTERVAL_MS);
};

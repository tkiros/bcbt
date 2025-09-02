import { db } from '../services/databaseService';

const PRUNING_INTERVAL_MS = 60 * 1000;

const pruneTokens = async () => {
  try {
    // Prune tokens older than 1 hour
    await db.query(`
      UPDATE tokens
      SET status = 'pruned_age'
      WHERE
        created_at < NOW() - INTERVAL '1 hour'
        AND trade_status != 'Open'
        AND status NOT LIKE 'pruned%';
    `);

    // Prune tokens inactive for 2 minutes
    await db.query(`
      UPDATE tokens
      SET status = 'pruned_inactive'
      WHERE mint IN (
        SELECT t.mint
        FROM tokens t
        LEFT JOIN (
          SELECT token_mint, MAX(timestamp) as last_tick_time
          FROM ticks
          GROUP BY token_mint
        ) latest_ticks ON t.mint = latest_ticks.token_mint
        WHERE
          t.trade_status != 'Open'
          AND t.status NOT LIKE 'pruned%'
          AND (latest_ticks.last_tick_time IS NULL OR latest_ticks.last_tick_time < NOW() - INTERVAL '2 minutes')
      );
    `);
  } catch (error) {
    console.error('Error during token pruning job:', error);
  }
};

export const startPruningJob = () => {
  pruneTokens();
  setInterval(pruneTokens, PRUNING_INTERVAL_MS);
};

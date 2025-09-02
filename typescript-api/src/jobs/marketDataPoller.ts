import { db } from '../services/databaseService';
import { getTokenInfo } from '../services/jupiterService';

const POLLING_INTERVAL_MS = 2000;

const pollMarketData = async () => {
  try {
    const trackedTokensResult = await db.query(`SELECT mint FROM tokens WHERE status = 'tracking'`);
    const trackedTokens: { mint: string }[] = trackedTokensResult.rows;
    if (trackedTokens.length === 0) return;

    const tokenInfoPromises = trackedTokens.map(token => getTokenInfo(token.mint));
    const tokenInfos = await Promise.all(tokenInfoPromises);

    const ticksToInsert = tokenInfos
      .filter(info => info !== null && info.mcap > 0)
      .map(info => ({ mint: info!.mint, mcap: info!.mcap }));

    if (ticksToInsert.length === 0) return;

    const insertPromises = ticksToInsert.map(tick => {
      const queryText = `
        INSERT INTO ticks (timestamp, token_mint, price_usd, market_cap_usd, volume)
        VALUES (NOW(), $1, 0, $2, 0);
      `;
      return db.query(queryText, [tick.mint, tick.mcap]);
    });

    await Promise.all(insertPromises);
  } catch (error) {
    console.error('Error during market data polling cycle:', error);
  }
};

export const startMarketDataPoller = () => {
  pollMarketData();
  setInterval(pollMarketData, POLLING_INTERVAL_MS);
};

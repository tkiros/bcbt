import WebSocket from 'ws';
import { db } from './databaseService';
import { processTokenFiltering } from './riskGatingService';

const PUMP_PORTAL_WSS = 'wss://pumpportal.fun/api/data';

interface PumpTokenData {
  mint: string;
  name: string;
  symbol: string;
  description: string;
  imageUrl: string;
  bondingCurveCapUsd?: number;
}

const handleNewToken = async (tokenData: PumpTokenData) => {
  const { mint, name, symbol, description, imageUrl, bondingCurveCapUsd } = tokenData;
  if (!mint) return;

  try {
    const queryText = `
      INSERT INTO tokens (mint, name, symbol, description, image_url, bonding_curve_cap_usd, status, trade_status)
      VALUES ($1, $2, $3, $4, $5, $6, 'discovered', 'None')
      ON CONFLICT (mint) DO NOTHING;
    `;
    const values = [mint, name, symbol, description, imageUrl, bondingCurveCapUsd ?? null];
    const result = await db.query(queryText, values);

    if (result.rowCount > 0) {
      processTokenFiltering(mint);
    }
  } catch (error) {
    console.error(`Failed to save or process token ${mint}:`, error);
  }
};

export const connectToPumpPortal = () => {
  const ws = new WebSocket(PUMP_PORTAL_WSS);

  ws.on('open', () => {
    ws.send(JSON.stringify({ method: "subscribe", keys: ["subscribeMigration"] }));
  });

  ws.on('message', (data: WebSocket.Data) => {
    try {
      const message = JSON.parse(data.toString());
      if (message.type === 'migration' && message.data) {
        handleNewToken(message.data);
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  });

  ws.on('close', () => {
    setTimeout(connectToPumpPortal, 5000);
  });

  ws.on('error', (error) => {
    console.error('PumpPortal WebSocket error:', error);
  });
};

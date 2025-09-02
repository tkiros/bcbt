import express from 'express';
import cors from 'cors';
import { db } from '../services/databaseService';

const app = express();
const PORT = process.env.API_PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/status', (req, res) => {
    res.json({ status: 'Running', timestamp: new Date().toISOString() });
});

app.get('/api/tokens', async (req, res) => {
  try {
    const result = await db.query(`SELECT * FROM tokens WHERE status = 'tracking' OR status = 'discovered' ORDER BY created_at DESC LIMIT 100`);
    res.json(result.rows);
  } catch (error) { res.status(500).json({ error: 'Failed to fetch tokens' }); }
});

app.get('/api/positions/open', async (req, res) => {
  try {
    const result = await db.query(`SELECT * FROM positions WHERE status = 'open' ORDER BY entry_timestamp DESC`);
    res.json(result.rows);
  } catch (error) { res.status(500).json({ error: 'Failed to fetch open positions' }); }
});

app.get('/api/positions/history', async (req, res) => {
  try {
    const result = await db.query(`SELECT * FROM positions WHERE status = 'closed' ORDER BY exit_timestamp DESC LIMIT 100`);
    res.json(result.rows);
  } catch (error) { res.status(500).json({ error: 'Failed to fetch trade history' }); }
});

app.get('/api/events', async (req, res) => {
    try {
      const result = await db.query(`SELECT * FROM signals ORDER BY created_at DESC LIMIT 50`);
      res.json(result.rows);
    } catch (error) { res.status(500).json({ error: 'Failed to fetch events' }); }
  });

export const startApiServer = () => {
  app.listen(PORT, () => {
    console.log(`🚀 API Server listening on http://localhost:${PORT}`);
  });
};

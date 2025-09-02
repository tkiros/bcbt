import axios from 'axios';

const JUPITER_API_BASE_URL = 'https://api.jup.ag/ultra/v1';
const API_KEY = process.env.JUP_API_KEY;

if (!API_KEY) {
  console.error('FATAL: JUP_API_KEY is not set in the environment variables.');
  process.exit(1);
}

export interface JupiterTokenInfo {
  mint: string;
  name: string;
  symbol: string;
  organicScoreLabel: 'high' | 'medium' | 'low';
  mcap: number;
  stats5m?: {
    buyVolume: number;
    sellVolume: number;
  };
}

export const getTokenInfo = async (mint: string): Promise<JupiterTokenInfo | null> => {
  try {
    const response = await axios.get<JupiterTokenInfo[]>(`${JUPITER_API_BASE_URL}/search`, {
      params: { query: mint },
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    if (response.data && response.data.length > 0) {
      return response.data[0];
    }
    return null;
  } catch (error) {
    return null;
  }
};

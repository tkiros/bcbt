import axios from 'axios';

const SOLANA_TRACKER_BASE_URL = 'https://data.solanatracker.io';
const API_KEY = process.env.SOLANA_TRACKER_API_KEY;

if (!API_KEY) {
  console.error('FATAL: SOLANA_TRACKER_API_KEY is not set in the environment variables.');
  process.exit(1);
}

interface RiskApiResponse {
  score: number;
  rugged: boolean;
}

export const getRiskScore = async (mint: string): Promise<number | null> => {
  try {
    const response = await axios.get<RiskApiResponse>(`${SOLANA_TRACKER_BASE_URL}/risk`, {
      params: { mint },
      headers: {
        'x-api-key': API_KEY,
      },
      timeout: 10000,
    });

    const data = response.data;
    if (data && typeof data.score === 'number') {
      if (data.rugged) return 10;
      return data.score;
    }
    return null;
  } catch (error) {
    return null;
  }
};

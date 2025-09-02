import { db } from './databaseService';
import { getRiskScore } from './solanaTrackerService';
import { getTokenInfo } from './jupiterService';

const RISK_THRESHOLD = 4;

const processOrganicFilter = async (mint: string): Promise<void> => {
  const tokenInfo = await getTokenInfo(mint);

  if (!tokenInfo) {
    await db.query(`UPDATE tokens SET status = 'rejected_organic_api_error' WHERE mint = $1`, [mint]);
    return;
  }

  const { organicScoreLabel } = tokenInfo;
  await db.query(`UPDATE tokens SET organic_score_label = $1 WHERE mint = $2`, [organicScoreLabel, mint]);

  if (organicScoreLabel === 'low') {
    await db.query(`UPDATE tokens SET status = 'rejected_low_organic' WHERE mint = $1`, [mint]);
  } else {
    await db.query(`UPDATE tokens SET status = 'tracking' WHERE mint = $1`, [mint]);
  }
};

export const processTokenFiltering = async (mint: string): Promise<void> => {
  const score = await getRiskScore(mint);

  if (score === null) {
    await db.query(`UPDATE tokens SET status = 'rejected_risk_api_error' WHERE mint = $1`, [mint]);
    return;
  }

  if (score > RISK_THRESHOLD) {
    await db.query(`UPDATE tokens SET status = 'rejected_high_risk', risk_score = $1 WHERE mint = $2`, [score, mint]);
  } else {
    await db.query(`UPDATE tokens SET status = 'risk_passed', risk_score = $1 WHERE mint = $2`, [score, mint]);
    await processOrganicFilter(mint);
  }
};

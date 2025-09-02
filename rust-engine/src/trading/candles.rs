use sqlx::{PgPool, types::BigDecimal, FromRow};
use chrono::{DateTime, Utc};

#[derive(Debug, FromRow)]
pub struct Candle {
    pub timestamp: DateTime<Utc>,
    pub token_mint: String,
    pub open: BigDecimal,
    pub high: BigDecimal,
    pub low: BigDecimal,
    pub close: BigDecimal,
    pub volume: BigDecimal,
}

pub async fn build_candles(pool: &PgPool) -> Result<(), sqlx::Error> {
    let query_1s = r#"
        WITH new_candles AS (
            SELECT
                time_bucket('1 second', timestamp) AS candle_time,
                token_mint,
                FIRST(market_cap_usd, timestamp) AS open,
                MAX(market_cap_usd) AS high,
                MIN(market_cap_usd) AS low,
                LAST(market_cap_usd, timestamp) AS close,
                SUM(volume) AS volume
            FROM ticks
            WHERE timestamp > (SELECT COALESCE(MAX(timestamp), '1970-01-01') FROM candles_1s)
            GROUP BY candle_time, token_mint
            HAVING COUNT(market_cap_usd) > 0
        )
        INSERT INTO candles_1s (timestamp, token_mint, open, high, low, close, volume)
        SELECT candle_time, token_mint, open, high, low, close, volume FROM new_candles
        ON CONFLICT (timestamp, token_mint) DO UPDATE
        SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low, close = EXCLUDED.close, volume = EXCLUDED.volume;
    "#;
    sqlx::query(query_1s).execute(pool).await?;

    let query_15s = r#"
        WITH new_candles AS (
            SELECT
                time_bucket('15 seconds', timestamp) AS candle_time,
                token_mint,
                FIRST(market_cap_usd, timestamp) AS open,
                MAX(market_cap_usd) AS high,
                MIN(market_cap_usd) AS low,
                LAST(market_cap_usd, timestamp) AS close,
                SUM(volume) AS volume
            FROM ticks
            WHERE timestamp > (SELECT COALESCE(MAX(timestamp), '1970-01-01') FROM candles_15s)
            GROUP BY candle_time, token_mint
            HAVING COUNT(market_cap_usd) > 0
        )
        INSERT INTO candles_15s (timestamp, token_mint, open, high, low, close, volume)
        SELECT candle_time, token_mint, open, high, low, close, volume FROM new_candles
        ON CONFLICT (timestamp, token_mint) DO UPDATE
        SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low, close = EXCLUDED.close, volume = EXCLUDED.volume;
    "#;
    sqlx::query(query_15s).execute(pool).await?;

    Ok(())
}

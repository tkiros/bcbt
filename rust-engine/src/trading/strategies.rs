use sqlx::{PgPool, FromRow};
use bigdecimal::{BigDecimal, FromPrimitive};
use crate::trading::candles::Candle;
use std::str::FromStr;

// --- Strategy Constants ---
const DIP_PERCENTAGE: &str = "0.97"; // 3% dip
const DEFAULT_BONDING_CURVE_CAP: i64 = 75_000;
const PSYCHOLOGICAL_CAP: i64 = 100_000;
const HARD_STOP_LOSS_PERCENTAGE: &str = "0.60"; // 40% loss
const FIB_LEVEL_1_TARGET: &str = "1.618";

// --- Structs for DB mapping ---
#[derive(FromRow)]
struct TradableToken {
    mint: String,
    bonding_curve_cap_usd: Option<BigDecimal>,
}

#[derive(FromRow)]
struct OpenPosition {
    id: i64,
    token_mint: String,
    entry_price: BigDecimal,
}

/// Detects "Dip and Reclaim" entry signals for eligible tokens.
pub async fn detect_entry_signals(pool: &PgPool) -> Result<(), sqlx::Error> {
    let tokens = sqlx::query_as::<_, TradableToken>(
        "SELECT mint, bonding_curve_cap_usd FROM tokens WHERE status = 'tracking' AND trade_status = 'None'"
    ).fetch_all(pool).await?;

    for token in tokens {
        let candles = sqlx::query_as::<_, Candle>(
            "SELECT * FROM candles_1s WHERE token_mint = $1 AND timestamp > NOW() - INTERVAL '10 minutes' ORDER BY timestamp ASC"
        ).bind(&token.mint).fetch_all(pool).await?;

        if let Some(latest_candle) = candles.last() {
            let default_cap = BigDecimal::from_i64(DEFAULT_BONDING_CURVE_CAP).unwrap();
            let reference_cap = token.bonding_curve_cap_usd.unwrap_or(default_cap);
            let final_ref_cap = if reference_cap < BigDecimal::from(1000) { BigDecimal::from(PSYCHOLOGICAL_CAP) } else { reference_cap };

            if let Ok(dip_multiplier) = BigDecimal::from_str(DIP_PERCENTAGE) {
                let dip_threshold = final_ref_cap.clone() * dip_multiplier;

                if latest_candle.close > final_ref_cap {
                    let has_dipped = candles.iter().take(candles.len() - 1).any(|c| c.low <= dip_threshold);
                    if has_dipped {
                        let mut tx = pool.begin().await?;
                        sqlx::query("INSERT INTO signals (token_mint, signal_type, price_at_signal, reason) VALUES ($1, 'ENTRY', $2, 'Dip and Reclaim')")
                            .bind(&token.mint).bind(&latest_candle.close).execute(&mut *tx).await?;
                        sqlx::query("UPDATE tokens SET trade_status = 'Open' WHERE mint = $1").bind(&token.mint).execute(&mut *tx).await?;
                        tx.commit().await?;
                    }
                }
            }
        }
    }
    Ok(())
}

/// Detects exit signals (stop-loss, take-profit) for open positions.
pub async fn detect_exit_signals(pool: &PgPool) -> Result<(), sqlx::Error> {
    let positions = sqlx::query_as::<_, OpenPosition>("SELECT id, token_mint, entry_price FROM positions WHERE status = 'open'").fetch_all(pool).await?;

    for position in positions {
        if let Some(candle) = sqlx::query_as::<_, Candle>("SELECT * FROM candles_15s WHERE token_mint = $1 ORDER BY timestamp DESC LIMIT 1").bind(&position.token_mint).fetch_optional(pool).await? {
            if let (Ok(stop_multiplier), Ok(fib_multiplier)) = (BigDecimal::from_str(HARD_STOP_LOSS_PERCENTAGE), BigDecimal::from_str(FIB_LEVEL_1_TARGET)) {
                let hard_stop_price = &position.entry_price * &stop_multiplier;
                if candle.low <= hard_stop_price {
                    let mut tx = pool.begin().await?;
                    sqlx::query("INSERT INTO signals (token_mint, signal_type, price_at_signal, reason) VALUES ($1, 'EXIT_FULL', $2, 'Stop-Loss Triggered')")
                        .bind(&position.token_mint).bind(&candle.close).execute(&mut *tx).await?;
                    sqlx::query("UPDATE positions SET status = 'closed', exit_price = $1, exit_timestamp = NOW() WHERE id = $2")
                        .bind(&candle.close).bind(position.id).execute(&mut *tx).await?;
                    sqlx::query("UPDATE tokens SET trade_status = 'None' WHERE mint = $1").bind(&position.token_mint).execute(&mut *tx).await?;
                    tx.commit().await?;
                    continue;
                }

                let fib1_target = &position.entry_price * &fib_multiplier;
                let signal_exists: (i64,) = sqlx::query_as("SELECT COUNT(*) FROM signals WHERE token_mint = $1 AND reason = 'Fib 161.8%' AND created_at > (SELECT entry_timestamp FROM positions WHERE id = $2)")
                    .bind(&position.token_mint).bind(position.id).fetch_one(pool).await?;
                if signal_exists.0 == 0 && candle.high >= fib1_target {
                    sqlx::query("INSERT INTO signals (token_mint, signal_type, price_at_signal, reason) VALUES ($1, 'EXIT_PARTIAL', $2, 'Fib 161.8%')")
                        .bind(&position.token_mint).bind(&candle.close).execute(pool).await?;
                }
            }
        }
    }
    Ok(())
}

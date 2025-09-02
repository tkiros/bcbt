use dotenv::dotenv;
use rust_engine::db;
use rust_engine::trading::{candles, strategies};
use tokio::time::{self, Duration};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();
    println!("Starting Rust Trading Engine...");

    let db_pool = db::create_pool().await?;
    sqlx::query("SELECT 1").execute(&db_pool).await?;
    println!("Database connection successful.");

    println!("Engine initialized. Starting main processing loop...");
    let mut interval = time::interval(Duration::from_secs(1));

    loop {
        interval.tick().await;

        if let Err(e) = candles::build_candles(&db_pool).await {
            eprintln!("Error building candles: {}", e);
        }

        if let Err(e) = strategies::detect_entry_signals(&db_pool).await {
            eprintln!("Error detecting entry signals: {}", e);
        }

        if let Err(e) = strategies::detect_exit_signals(&db_pool).await {
            eprintln!("Error detecting exit signals: {}", e);
        }
    }
}

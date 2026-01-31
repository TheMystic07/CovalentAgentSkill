/**
 * GoldRush Streaming API - OHLCV Tokens Example
 * 
 * Demonstrates real-time token price candlestick data streaming
 * using WebSocket subscriptions.
 */

import {
    GoldRushClient,
    StreamingChain,
    StreamingInterval,
    StreamingTimeframe
} from "@covalenthq/client-sdk";

// Initialize client with streaming callbacks
const client = new GoldRushClient(
    process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY",
    {}, // REST API options
    {
        // WebSocket connection lifecycle callbacks
        onConnecting: () => console.log("🔄 Connecting to streaming service..."),
        onOpened: () => console.log("✅ Connected to streaming service!"),
        onClosed: () => console.log("🔌 Disconnected from streaming service"),
        onError: (error) => console.error("❌ Streaming error:", error),
    }
);

/**
 * Subscribe to OHLCV token price data
 * 
 * @param chain - The blockchain to stream from
 * @param tokenAddresses - Array of token contract addresses
 * @param interval - Candle interval (1m, 5m, 15m, etc.)
 * @param timeframe - Historical data window
 */
async function subscribeToTokenPrices(
    chain: StreamingChain,
    tokenAddresses: string[],
    interval: StreamingInterval = StreamingInterval.ONE_MINUTE,
    timeframe: StreamingTimeframe = StreamingTimeframe.ONE_HOUR
) {
    console.log(`\n🎯 Subscribing to OHLCV data for ${tokenAddresses.length} token(s)...`);
    console.log(`Chain: ${chain}`);
    console.log(`Interval: ${interval}`);
    console.log(`Timeframe: ${timeframe}\n`);

    const subscription = client.StreamingService.subscribeToOHLCVTokens(
        {
            chain_name: chain,
            token_addresses: tokenAddresses,
            interval: interval,
            timeframe: timeframe,
        },
        {
            next: (data) => {
                // Process incoming price data
                console.log("\n📊 OHLCV Candle Received:");
                console.log(`   Token: ${data.base_token?.contract_ticker_symbol}`);
                console.log(`   Address: ${data.base_token?.contract_address}`);
                console.log(`   Timestamp: ${data.timestamp}`);
                console.log(`   Interval: ${data.interval}`);
                console.log(`   ─────────────────────────`);
                console.log(`   Open:   $${data.open?.toFixed(8)}`);
                console.log(`   High:   $${data.high?.toFixed(8)}`);
                console.log(`   Low:    $${data.low?.toFixed(8)}`);
                console.log(`   Close:  $${data.close?.toFixed(8)}`);
                console.log(`   Volume: ${data.volume?.toFixed(4)}`);
                console.log(`   Volume USD: $${data.volume_usd?.toLocaleString()}`);

                // Calculate price change
                if (data.open && data.close) {
                    const change = ((data.close - data.open) / data.open) * 100;
                    const emoji = change >= 0 ? "📈" : "📉";
                    console.log(`   Change: ${emoji} ${change.toFixed(2)}%`);
                }
            },
            error: (error) => {
                console.error("❌ Stream error:", error);
            },
            complete: () => {
                console.log("✅ Stream completed");
            },
        }
    );

    return subscription;
}

/**
 * Example: Track VIRTUAL token price on Base
 */
async function trackVirtualToken() {
    // VIRTUAL Protocol token on Base
    const virtualAddress = "0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b";

    await subscribeToTokenPrices(
        StreamingChain.BASE_MAINNET,
        [virtualAddress],
        StreamingInterval.ONE_MINUTE,
        StreamingTimeframe.ONE_HOUR
    );
}

/**
 * Example: Track multiple tokens simultaneously
 */
async function trackMultipleTokens() {
    // Multiple tokens on Base
    const tokens = [
        "0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b", // VIRTUAL
        "0x4200000000000000000000000000000000000006", // WETH on Base
    ];

    await subscribeToTokenPrices(
        StreamingChain.BASE_MAINNET,
        tokens,
        StreamingInterval.FIVE_MINUTES,
        StreamingTimeframe.SIX_HOURS
    );
}

/**
 * Example: Build a simple price alert system
 */
async function priceAlertSystem() {
    const targetToken = "0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b";
    const alertThreshold = 0.05; // 5% price change threshold

    let lastPrice: number | null = null;

    console.log("\n🔔 Price Alert System Active\n");
    console.log(`Threshold: ${alertThreshold * 100}% change\n`);

    client.StreamingService.subscribeToOHLCVTokens(
        {
            chain_name: StreamingChain.BASE_MAINNET,
            token_addresses: [targetToken],
            interval: StreamingInterval.ONE_MINUTE,
            timeframe: StreamingTimeframe.ONE_HOUR,
        },
        {
            next: (data) => {
                const currentPrice = data.close;

                if (currentPrice && lastPrice) {
                    const change = (currentPrice - lastPrice) / lastPrice;

                    if (Math.abs(change) >= alertThreshold) {
                        const direction = change > 0 ? "🚀 UP" : "🔻 DOWN";
                        console.log("\n⚠️  PRICE ALERT!");
                        console.log(`   ${data.base_token?.contract_ticker_symbol} moved ${direction}`);
                        console.log(`   From: $${lastPrice.toFixed(8)}`);
                        console.log(`   To: $${currentPrice.toFixed(8)}`);
                        console.log(`   Change: ${(change * 100).toFixed(2)}%`);
                    }
                }

                if (currentPrice) {
                    lastPrice = currentPrice;
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Alert system stopped"),
        }
    );
}

/**
 * Example: Aggregate candle data for analysis
 */
async function candleAggregator() {
    const candles: any[] = [];
    const maxCandles = 60; // Keep last 60 candles

    console.log("\n📊 Candle Aggregator Active\n");

    client.StreamingService.subscribeToOHLCVTokens(
        {
            chain_name: StreamingChain.BASE_MAINNET,
            token_addresses: ["0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b"],
            interval: StreamingInterval.ONE_MINUTE,
            timeframe: StreamingTimeframe.ONE_HOUR,
        },
        {
            next: (data) => {
                candles.push({
                    timestamp: data.timestamp,
                    open: data.open,
                    high: data.high,
                    low: data.low,
                    close: data.close,
                    volume: data.volume,
                });

                // Keep only last N candles
                if (candles.length > maxCandles) {
                    candles.shift();
                }

                // Calculate simple statistics
                const closes = candles.map(c => c.close).filter(Boolean);
                if (closes.length >= 10) {
                    const sma10 = closes.slice(-10).reduce((a, b) => a + b, 0) / 10;
                    const sma20 = closes.length >= 20
                        ? closes.slice(-20).reduce((a, b) => a + b, 0) / 20
                        : null;

                    console.log(`Candles: ${candles.length} | SMA10: $${sma10.toFixed(8)} | SMA20: ${sma20 ? "$" + sma20.toFixed(8) : "N/A"}`);
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Aggregator stopped"),
        }
    );
}

// Main execution
async function main() {
    console.log("=".repeat(50));
    console.log(" GoldRush OHLCV Token Stream Example");
    console.log("=".repeat(50));

    // Choose one example to run:
    await trackVirtualToken();
    // await trackMultipleTokens();
    // await priceAlertSystem();
    // await candleAggregator();

    // Keep the process running
    console.log("\nPress Ctrl+C to stop streaming...\n");
}

main().catch(console.error);

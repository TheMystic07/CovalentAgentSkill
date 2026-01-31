/**
 * GoldRush Streaming API - New DEX Pairs Stream
 * 
 * Demonstrates real-time detection of newly created trading pairs
 * across supported DEXes. Useful for sniping bots and new token alerts.
 */

import {
    GoldRushClient,
    StreamingChain
} from "@covalenthq/client-sdk";

// Initialize client with streaming callbacks
const client = new GoldRushClient(
    process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY",
    {},
    {
        onConnecting: () => console.log("🔄 Connecting..."),
        onOpened: () => console.log("✅ Connected!"),
        onClosed: () => console.log("🔌 Disconnected"),
        onError: (error) => console.error("❌ Error:", error),
    }
);

/**
 * Supported DEXes by chain
 */
const SUPPORTED_DEXES = {
    BASE_MAINNET: ["UNISWAP_V2", "UNISWAP_V3", "VIRTUALS_V2", "CLANKER"],
    SOLANA_MAINNET: ["RAYDIUM_AMM", "RAYDIUM_CPMM", "PUMP_FUN", "PUMP_FUN_AMM", "MOONSHOT", "METEORA_DAMM", "METEORA_DLMM"],
    ETH_MAINNET: ["UNISWAP_V2", "UNISWAP_V3"],
    BSC_MAINNET: ["PANCAKESWAP_V2", "PANCAKESWAP_V3"],
};

/**
 * Subscribe to new DEX pairs on a specific chain/DEX
 */
async function subscribeToNewPairs(
    chain: StreamingChain,
    dexName: string
) {
    console.log(`\n🎯 Watching for new pairs on ${chain} - ${dexName}`);
    console.log("=".repeat(50) + "\n");

    client.StreamingService.subscribeToNewDEXPairs(
        {
            chain_name: chain,
            dex_name: dexName,
        },
        {
            next: (pair) => {
                console.log("\n🆕 NEW PAIR DETECTED!");
                console.log("═".repeat(40));

                // Base token info
                console.log("\n📌 Base Token:");
                console.log(`   Name: ${pair.base_token?.contract_name}`);
                console.log(`   Symbol: ${pair.base_token?.contract_ticker_symbol}`);
                console.log(`   Address: ${pair.base_token?.contract_address}`);
                console.log(`   Decimals: ${pair.base_token?.contract_decimals}`);

                // Quote token info
                console.log("\n💵 Quote Token:");
                console.log(`   Name: ${pair.quote_token?.contract_name}`);
                console.log(`   Symbol: ${pair.quote_token?.contract_ticker_symbol}`);
                console.log(`   Address: ${pair.quote_token?.contract_address}`);

                // Pair info
                console.log("\n📊 Pair Details:");
                console.log(`   Pair Address: ${pair.pair_address}`);
                console.log(`   DEX: ${pair.dex_name}`);
                console.log(`   Chain: ${pair.chain_name}`);
                console.log(`   Created At: ${pair.created_at || "Just now"}`);

                // Liquidity info if available
                if (pair.liquidity_usd) {
                    console.log(`   Liquidity: $${pair.liquidity_usd.toLocaleString()}`);
                }

                console.log("\n" + "═".repeat(40));
            },
            error: (error) => {
                console.error("❌ Stream error:", error);
            },
            complete: () => {
                console.log("Stream completed");
            },
        }
    );
}

/**
 * Example: Watch for new pairs on Base Uniswap V2
 */
async function watchBaseUniswap() {
    await subscribeToNewPairs(
        StreamingChain.BASE_MAINNET,
        "UNISWAP_V2"
    );
}

/**
 * Example: Watch for new pairs on Solana Pump.fun
 */
async function watchPumpFun() {
    await subscribeToNewPairs(
        StreamingChain.SOLANA_MAINNET,
        "PUMP_FUN"
    );
}

/**
 * Example: Watch for new pairs on Solana Raydium
 */
async function watchRaydium() {
    await subscribeToNewPairs(
        StreamingChain.SOLANA_MAINNET,
        "RAYDIUM_AMM"
    );
}

/**
 * Example: New pair filter with criteria
 */
async function filteredPairWatch() {
    console.log("\n🎯 Watching for new pairs with filtering...\n");

    // Filter criteria
    const minLiquidity = 1000; // Minimum $1000 liquidity
    const excludedSymbols = ["SCAM", "RUG", "FAKE"];

    client.StreamingService.subscribeToNewDEXPairs(
        {
            chain_name: StreamingChain.BASE_MAINNET,
            dex_name: "UNISWAP_V2",
        },
        {
            next: (pair) => {
                // Apply filters
                const symbol = pair.base_token?.contract_ticker_symbol?.toUpperCase() || "";

                // Skip excluded symbols
                if (excludedSymbols.some(s => symbol.includes(s))) {
                    console.log(`⏭️  Skipped: ${symbol} (excluded pattern)`);
                    return;
                }

                // Check liquidity if available
                if (pair.liquidity_usd && pair.liquidity_usd < minLiquidity) {
                    console.log(`⏭️  Skipped: ${symbol} (low liquidity: $${pair.liquidity_usd})`);
                    return;
                }

                // Passed all filters!
                console.log(`\n✅ MATCHED: ${pair.base_token?.contract_ticker_symbol}`);
                console.log(`   Address: ${pair.base_token?.contract_address}`);
                console.log(`   Pair: ${pair.pair_address}`);
                if (pair.liquidity_usd) {
                    console.log(`   Liquidity: $${pair.liquidity_usd.toLocaleString()}`);
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Stream ended"),
        }
    );
}

/**
 * Example: Log new pairs to a data structure for analysis
 */
async function pairCollector() {
    const discoveredPairs: Map<string, any> = new Map();

    console.log("\n📋 Collecting new pairs...\n");

    client.StreamingService.subscribeToNewDEXPairs(
        {
            chain_name: StreamingChain.BASE_MAINNET,
            dex_name: "UNISWAP_V2",
        },
        {
            next: (pair) => {
                const key = pair.pair_address;

                discoveredPairs.set(key, {
                    symbol: pair.base_token?.contract_ticker_symbol,
                    address: pair.base_token?.contract_address,
                    pairAddress: pair.pair_address,
                    dex: pair.dex_name,
                    discoveredAt: new Date().toISOString(),
                    liquidity: pair.liquidity_usd,
                });

                console.log(`📦 Collected: ${pair.base_token?.contract_ticker_symbol} | Total: ${discoveredPairs.size} pairs`);

                // Export periodically (every 10 pairs)
                if (discoveredPairs.size % 10 === 0) {
                    console.log("\n📊 Current Collection:");
                    for (const [_, p] of discoveredPairs) {
                        console.log(`   ${p.symbol}: ${p.address}`);
                    }
                    console.log();
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => {
                console.log("\n📋 Final Collection:");
                console.log(JSON.stringify([...discoveredPairs.values()], null, 2));
            },
        }
    );
}

/**
 * Example: Alert on high-value new pairs
 */
async function highValuePairAlerts() {
    const highValueThreshold = 10000; // $10k

    console.log(`\n💰 Watching for high-value new pairs (>$${highValueThreshold.toLocaleString()})...\n`);

    client.StreamingService.subscribeToNewDEXPairs(
        {
            chain_name: StreamingChain.BASE_MAINNET,
            dex_name: "UNISWAP_V2",
        },
        {
            next: (pair) => {
                if (pair.liquidity_usd && pair.liquidity_usd >= highValueThreshold) {
                    console.log("\n🚨 HIGH VALUE PAIR ALERT!");
                    console.log("═".repeat(40));
                    console.log(`Token: ${pair.base_token?.contract_ticker_symbol}`);
                    console.log(`Address: ${pair.base_token?.contract_address}`);
                    console.log(`Liquidity: $${pair.liquidity_usd.toLocaleString()}`);
                    console.log(`Pair: ${pair.pair_address}`);
                    console.log("═".repeat(40));
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Alert stopped"),
        }
    );
}

// Main execution
async function main() {
    console.log("=".repeat(50));
    console.log(" GoldRush New DEX Pairs Stream Example");
    console.log("=".repeat(50));

    // Choose one example to run:
    await watchBaseUniswap();
    // await watchPumpFun();
    // await watchRaydium();
    // await filteredPairWatch();
    // await pairCollector();
    // await highValuePairAlerts();

    console.log("\nPress Ctrl+C to stop streaming...\n");
}

main().catch(console.error);

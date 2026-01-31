/**
 * GoldRush Streaming API - Wallet Activity Stream
 * 
 * Demonstrates real-time wallet transaction tracking for
 * copy trading, alerts, and activity monitoring.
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
 * Subscribe to wallet activity for one or more addresses
 */
async function subscribeToWalletActivity(
    chain: StreamingChain,
    walletAddresses: string[]
) {
    console.log(`\n👁️  Watching ${walletAddresses.length} wallet(s)...`);
    console.log("=".repeat(50));

    for (const addr of walletAddresses) {
        console.log(`   📍 ${addr}`);
    }
    console.log("=".repeat(50) + "\n");

    client.StreamingService.subscribeToWalletActivity(
        {
            chain_name: chain,
            wallet_addresses: walletAddresses,
        },
        {
            next: (activity) => {
                console.log("\n🔔 WALLET ACTIVITY DETECTED!");
                console.log("─".repeat(40));

                // Transaction info
                console.log(`TX Hash: ${activity.tx_hash}`);
                console.log(`Block: ${activity.block_height}`);
                console.log(`Timestamp: ${activity.timestamp}`);

                // Wallet info
                console.log(`\nWallet: ${activity.wallet_address}`);

                // Transaction direction
                const isOutgoing = activity.from_address?.toLowerCase() ===
                    activity.wallet_address?.toLowerCase();
                console.log(`Direction: ${isOutgoing ? "📤 OUTGOING" : "📥 INCOMING"}`);

                // From/To
                console.log(`From: ${activity.from_address}`);
                console.log(`To: ${activity.to_address}`);

                // Value/Amount
                if (activity.value) {
                    console.log(`Value: ${activity.value}`);
                }

                // Token info if it's a token transfer
                if (activity.token_address) {
                    console.log(`\n🪙 Token Transfer:`);
                    console.log(`   Token: ${activity.token_symbol || activity.token_address}`);
                    console.log(`   Amount: ${activity.token_amount}`);
                }

                // Method/Function called
                if (activity.method_name) {
                    console.log(`\n📋 Method: ${activity.method_name}`);
                }

                console.log("─".repeat(40));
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
 * Example: Track a whale wallet
 */
async function trackWhaleWallet() {
    // Example: Track a known whale wallet on Solana
    const whaleWallet = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"; // Example

    await subscribeToWalletActivity(
        StreamingChain.SOLANA_MAINNET,
        [whaleWallet]
    );
}

/**
 * Example: Multi-wallet tracking for copy trading
 */
async function copyTradingSetup() {
    // Track multiple "smart money" wallets
    const smartMoneyWallets = [
        "WalletAddress1",
        "WalletAddress2",
        "WalletAddress3",
    ];

    console.log("\n💼 Copy Trading Mode Active\n");
    console.log("Tracking smart money wallets for trade signals...\n");

    client.StreamingService.subscribeToWalletActivity(
        {
            chain_name: StreamingChain.SOLANA_MAINNET,
            wallet_addresses: smartMoneyWallets,
        },
        {
            next: (activity) => {
                // Analyze the activity for trade signals
                const isBuy = activity.method_name?.toLowerCase().includes("buy") ||
                    activity.method_name?.toLowerCase().includes("swap");

                if (isBuy && activity.token_address) {
                    console.log("\n🎯 POTENTIAL BUY SIGNAL!");
                    console.log(`Wallet: ${activity.wallet_address}`);
                    console.log(`Token: ${activity.token_symbol || activity.token_address}`);
                    console.log(`Amount: ${activity.token_amount}`);
                    console.log(`TX: ${activity.tx_hash}`);

                    // Here you could trigger your own trade
                    // await executeCopyTrade(activity);
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Copy trading stopped"),
        }
    );
}

/**
 * Example: Activity summarizer
 */
async function activitySummarizer() {
    const activityLog: any[] = [];
    const walletStats: Map<string, { txCount: number; totalVolume: number }> = new Map();

    console.log("\n📊 Activity Summarizer Active\n");

    const targetWallet = "YourWalletAddress";

    client.StreamingService.subscribeToWalletActivity(
        {
            chain_name: StreamingChain.SOLANA_MAINNET,
            wallet_addresses: [targetWallet],
        },
        {
            next: (activity) => {
                // Log activity
                activityLog.push({
                    timestamp: activity.timestamp,
                    type: activity.method_name,
                    token: activity.token_symbol,
                    amount: activity.token_amount,
                    tx: activity.tx_hash,
                });

                // Update stats
                const wallet = activity.wallet_address || targetWallet;
                const stats = walletStats.get(wallet) || { txCount: 0, totalVolume: 0 };
                stats.txCount++;

                if (activity.value_usd) {
                    stats.totalVolume += activity.value_usd;
                }

                walletStats.set(wallet, stats);

                // Print summary every 5 transactions
                if (activityLog.length % 5 === 0) {
                    console.log("\n📈 Activity Summary:");
                    console.log(`   Total Transactions: ${activityLog.length}`);
                    for (const [addr, s] of walletStats) {
                        console.log(`   ${addr.slice(0, 8)}...: ${s.txCount} txs, $${s.totalVolume.toFixed(2)}`);
                    }
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => {
                console.log("\n📋 Final Summary:");
                console.log(JSON.stringify(activityLog, null, 2));
            },
        }
    );
}

/**
 * Example: Transaction alerts with custom rules
 */
async function customAlertRules() {
    const alertRules = [
        {
            name: "Large Transfer",
            condition: (activity: any) =>
                activity.value_usd && activity.value_usd > 10000,
            action: (activity: any) =>
                console.log(`🚨 LARGE TRANSFER: $${activity.value_usd}`),
        },
        {
            name: "DEX Interaction",
            condition: (activity: any) =>
                activity.method_name?.includes("swap") ||
                activity.method_name?.includes("trade"),
            action: (activity: any) =>
                console.log(`🔄 DEX TRADE: ${activity.method_name}`),
        },
        {
            name: "NFT Activity",
            condition: (activity: any) =>
                activity.is_nft_transfer === true,
            action: (activity: any) =>
                console.log(`🎨 NFT TRANSFER: ${activity.token_address}`),
        },
    ];

    console.log("\n🔔 Custom Alert Rules Active\n");
    console.log("Rules:");
    alertRules.forEach(r => console.log(`   - ${r.name}`));
    console.log();

    const targetWallet = "YourWalletAddress";

    client.StreamingService.subscribeToWalletActivity(
        {
            chain_name: StreamingChain.SOLANA_MAINNET,
            wallet_addresses: [targetWallet],
        },
        {
            next: (activity) => {
                // Check each rule
                for (const rule of alertRules) {
                    if (rule.condition(activity)) {
                        console.log(`\n⚡ Rule Triggered: ${rule.name}`);
                        rule.action(activity);
                    }
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => console.log("Alerts stopped"),
        }
    );
}

/**
 * Example: Portfolio tracker with real-time updates
 */
async function portfolioTracker() {
    interface Portfolio {
        [token: string]: {
            balance: number;
            lastUpdate: string;
        };
    }

    const portfolio: Portfolio = {};

    console.log("\n💰 Portfolio Tracker Active\n");

    const myWallet = "YourWalletAddress";

    client.StreamingService.subscribeToWalletActivity(
        {
            chain_name: StreamingChain.SOLANA_MAINNET,
            wallet_addresses: [myWallet],
        },
        {
            next: (activity) => {
                if (activity.token_symbol && activity.token_amount) {
                    const token = activity.token_symbol;
                    const amount = parseFloat(activity.token_amount) || 0;
                    const isIncoming = activity.to_address?.toLowerCase() ===
                        myWallet.toLowerCase();

                    // Update portfolio
                    if (!portfolio[token]) {
                        portfolio[token] = { balance: 0, lastUpdate: "" };
                    }

                    portfolio[token].balance += isIncoming ? amount : -amount;
                    portfolio[token].lastUpdate = activity.timestamp || new Date().toISOString();

                    // Print updated portfolio
                    console.log("\n💼 Portfolio Update:");
                    for (const [t, data] of Object.entries(portfolio)) {
                        console.log(`   ${t}: ${data.balance.toFixed(4)}`);
                    }
                }
            },
            error: (error) => console.error("Error:", error),
            complete: () => {
                console.log("\n📊 Final Portfolio:");
                console.log(JSON.stringify(portfolio, null, 2));
            },
        }
    );
}

// Main execution
async function main() {
    console.log("=".repeat(50));
    console.log(" GoldRush Wallet Activity Stream Example");
    console.log("=".repeat(50));

    // Choose one example to run:
    await trackWhaleWallet();
    // await copyTradingSetup();
    // await activitySummarizer();
    // await customAlertRules();
    // await portfolioTracker();

    console.log("\nPress Ctrl+C to stop streaming...\n");
}

main().catch(console.error);

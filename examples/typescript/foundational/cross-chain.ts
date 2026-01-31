/**
 * GoldRush API - Cross-Chain Examples
 * 
 * Demonstrates multichain capabilities including address activity
 * detection, cross-chain balances, and chain information.
 */

import { GoldRushClient } from "@covalenthq/client-sdk";

const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY");

/**
 * Get activity across all chains for an address
 * Useful to find which chains a wallet has been active on
 */
async function getAddressActivity(walletAddress: string) {
    console.log(`\nFinding activity for ${walletAddress} across all chains...`);

    const response = await client.BaseService.getAddressActivity(walletAddress);

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Multi-Chain Activity ---\n`);
    console.log(`Wallet: ${response.data.address}`);
    console.log(`Updated: ${response.data.updated_at}`);
    console.log(`\nActive on ${response.data.items.length} chains:\n`);

    for (const chain of response.data.items) {
        console.log(`🔗 ${chain.name}`);
        console.log(`   Chain ID: ${chain.chain_id}`);
        console.log(`   Category: ${chain.category_label}`);
        console.log(`   Last Seen: ${chain.last_seen_at}`);
        console.log(`   Testnet: ${chain.is_testnet ? "Yes" : "No"}`);
        if (chain.logo_url) {
            console.log(`   Logo: ${chain.logo_url}`);
        }
        console.log();
    }

    // Summary
    const mainnets = response.data.items.filter(c => !c.is_testnet);
    const testnets = response.data.items.filter(c => c.is_testnet);

    console.log(`--- Summary ---`);
    console.log(`Mainnets: ${mainnets.length}`);
    console.log(`Testnets: ${testnets.length}`);
}

/**
 * Get token balances across multiple chains
 */
async function getMultichainBalances(walletAddress: string, chains: string[]) {
    console.log(`\nFetching balances across ${chains.length} chains...`);

    const allBalances: Record<string, any[]> = {};
    let totalValueUsd = 0;

    for (const chain of chains) {
        const response = await client.BalanceService.getTokenBalancesForWalletAddress(
            chain,
            walletAddress,
            { quoteCurrency: "USD", noSpam: true }
        );

        if (!response.error && response.data.items.length > 0) {
            allBalances[chain] = response.data.items;

            // Sum up values
            for (const token of response.data.items) {
                totalValueUsd += token.quote || 0;
            }
        }
    }

    console.log(`\n--- Multi-Chain Portfolio ---\n`);

    for (const [chain, tokens] of Object.entries(allBalances)) {
        const chainTotal = tokens.reduce((sum, t) => sum + (t.quote || 0), 0);
        console.log(`\n🔗 ${chain.toUpperCase()}`);
        console.log(`   Total Value: $${chainTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
        console.log(`   Tokens: ${tokens.length}`);

        // Show top 3 tokens by value
        const sorted = tokens.sort((a, b) => (b.quote || 0) - (a.quote || 0));
        for (const token of sorted.slice(0, 3)) {
            console.log(`     ${token.contract_ticker_symbol}: ${token.pretty_quote || "$0.00"}`);
        }
    }

    console.log(`\n--- Portfolio Total ---`);
    console.log(`Total Value: $${totalValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
}

/**
 * Get all supported chains
 */
async function getAllChains() {
    console.log(`\nFetching all supported chains...`);

    const response = await client.BaseService.getAllChains();

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Supported Chains ---\n`);
    console.log(`Total: ${response.data.items.length} chains\n`);

    // Group by category
    const categories: Record<string, any[]> = {};

    for (const chain of response.data.items) {
        const category = chain.category_label || "Other";
        if (!categories[category]) {
            categories[category] = [];
        }
        categories[category].push(chain);
    }

    for (const [category, chains] of Object.entries(categories)) {
        console.log(`\n📁 ${category}`);
        for (const chain of chains.slice(0, 5)) {
            console.log(`   ${chain.name} (${chain.chain_id}) - ${chain.label}`);
        }
        if (chains.length > 5) {
            console.log(`   ... and ${chains.length - 5} more`);
        }
    }
}

/**
 * Get chain synchronization status
 */
async function getChainStatus() {
    console.log(`\nFetching chain status...`);

    const response = await client.BaseService.getAllChainStatus();

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Chain Sync Status ---\n`);

    for (const chain of response.data.items.slice(0, 10)) {
        const syncedPercent = chain.synced_block_height && chain.chain_tip_height
            ? ((chain.synced_block_height / chain.chain_tip_height) * 100).toFixed(2)
            : "N/A";

        console.log(`${chain.name}:`);
        console.log(`  Synced: ${chain.synced_block_height?.toLocaleString()}`);
        console.log(`  Tip: ${chain.chain_tip_height?.toLocaleString()}`);
        console.log(`  Progress: ${syncedPercent}%`);
        console.log();
    }
}

/**
 * Get gas prices for multiple chains
 */
async function getMultichainGasPrices(chains: string[]) {
    console.log(`\nFetching gas prices across chains...`);

    console.log(`\n--- Gas Prices ---\n`);

    for (const chain of chains) {
        const response = await client.BaseService.getGasPrices(chain);

        if (!response.error && response.data.items.length > 0) {
            console.log(`🔗 ${chain}:`);
            for (const priceLevel of response.data.items) {
                console.log(`   ${priceLevel.interval}: ${priceLevel.gas_price} gwei`);
                console.log(`      Pretty: ${priceLevel.pretty_gas_price}`);
            }
            console.log();
        }
    }
}

/**
 * Aggregate transaction counts across chains
 */
async function getMultichainTxSummary(walletAddress: string, chains: string[]) {
    console.log(`\nFetching transaction summary across chains...`);

    let totalTxCount = 0;
    let totalGasSpent = 0;
    const chainSummaries: Record<string, any> = {};

    for (const chain of chains) {
        const response = await client.TransactionService.getTransactionSummary(
            chain,
            walletAddress
        );

        if (!response.error && response.data.items.length > 0) {
            const summary = response.data.items[0];
            totalTxCount += summary.total_count || 0;

            if (summary.gas_summary) {
                totalGasSpent += summary.gas_summary.total_gas_quote || 0;
            }

            chainSummaries[chain] = {
                txCount: summary.total_count,
                gasSpent: summary.gas_summary?.pretty_total_gas_quote || "N/A",
                firstTx: summary.earliest_transaction?.block_signed_at,
                lastTx: summary.latest_transaction?.block_signed_at,
            };
        }
    }

    console.log(`\n--- Multi-Chain Transaction Summary ---\n`);
    console.log(`Wallet: ${walletAddress}`);
    console.log(`Total Transactions: ${totalTxCount}`);
    console.log(`Total Gas Spent: $${totalGasSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);

    console.log(`\nBy Chain:`);
    for (const [chain, summary] of Object.entries(chainSummaries)) {
        console.log(`\n🔗 ${chain}:`);
        console.log(`   Transactions: ${summary.txCount}`);
        console.log(`   Gas Spent: ${summary.gasSpent}`);
        console.log(`   First TX: ${summary.firstTx || "N/A"}`);
        console.log(`   Last TX: ${summary.lastTx || "N/A"}`);
    }
}

// Main execution
async function main() {
    const wallet = "demo.eth";
    const popularChains = [
        "eth-mainnet",
        "matic-mainnet",
        "arbitrum-mainnet",
        "optimism-mainnet",
        "base-mainnet",
    ];

    // Discover which chains the wallet is active on
    await getAddressActivity(wallet);

    // Get balances across multiple chains
    await getMultichainBalances(wallet, popularChains);

    // Uncomment to test other functions:
    // await getAllChains();
    // await getChainStatus();
    // await getMultichainGasPrices(popularChains);
    // await getMultichainTxSummary(wallet, popularChains);
}

main().catch(console.error);

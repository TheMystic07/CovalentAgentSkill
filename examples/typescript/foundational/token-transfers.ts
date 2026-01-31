/**
 * GoldRush API - Token Transfers Example
 * 
 * Demonstrates how to fetch ERC20 token transfer history
 * for a wallet address with pagination support.
 */

import { GoldRushClient } from "@covalenthq/client-sdk";

const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY");

/**
 * Get all ERC20 token transfers for a wallet
 */
async function getTokenTransfers(
    chain: string,
    walletAddress: string,
    contractAddress?: string
) {
    console.log(`\nFetching token transfers for ${walletAddress}...`);

    const response = await client.BalanceService.getErc20TransfersForWalletAddress(
        chain,
        walletAddress,
        {
            contractAddress, // Optional: filter by specific token
            quoteCurrency: "USD",
            pageSize: 10, // Limit results per page
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Token Transfers ---\n`);

    for (const transfer of response.data.items) {
        const isIncoming = transfer.transfer_type === "IN";
        const direction = isIncoming ? "📥 IN" : "📤 OUT";

        // Calculate human-readable amount
        const amount = parseFloat(transfer.delta) / Math.pow(10, transfer.contract_decimals);

        console.log(`${direction} ${Math.abs(amount).toLocaleString()} ${transfer.contract_ticker_symbol}`);
        console.log(`  TX: ${transfer.tx_hash}`);
        console.log(`  From: ${transfer.from_address}`);
        console.log(`  To: ${transfer.to_address}`);
        console.log(`  Value: ${transfer.pretty_delta_quote || "N/A"}`);
        console.log(`  Block: ${transfer.block_height}`);
        console.log(`  Time: ${transfer.block_signed_at}`);
        console.log();
    }

    // Handle pagination
    if (response.data.pagination) {
        console.log(`\n--- Pagination ---`);
        console.log(`Total Items: ${response.data.pagination.total_count}`);
        console.log(`Page: ${response.data.pagination.page_number}`);
        console.log(`Has More: ${response.data.pagination.has_more}`);
    }
}

/**
 * Get transfers with pagination using next/prev
 */
async function getTransfersWithPagination(chain: string, walletAddress: string) {
    console.log(`\nFetching transfers with pagination...`);

    let response = await client.BalanceService.getErc20TransfersForWalletAddressByPage(
        chain,
        walletAddress,
        {
            pageSize: 5,
        }
    );

    let pageNum = 1;

    while (!response.error && response.data.items.length > 0) {
        console.log(`\n--- Page ${pageNum} ---`);

        for (const transfer of response.data.items) {
            const amount = parseFloat(transfer.delta) / Math.pow(10, transfer.contract_decimals);
            console.log(`${transfer.contract_ticker_symbol}: ${amount.toLocaleString()}`);
        }

        // Check if there are more pages
        if (!response.data.pagination?.has_more) {
            break;
        }

        // Get next page (limit to 3 pages for demo)
        if (pageNum >= 3) {
            console.log("\n(Stopping at page 3 for demo)");
            break;
        }

        // Use the next() helper method
        response = await response.data.next();
        pageNum++;
    }
}

/**
 * Get token transfer summary statistics
 */
async function getTransferStats(chain: string, walletAddress: string) {
    console.log(`\nCalculating transfer statistics...`);

    const response = await client.BalanceService.getErc20TransfersForWalletAddressByPage(
        chain,
        walletAddress,
        {
            pageSize: 100,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    // Group by token
    const tokenStats: Record<string, { in: number; out: number; symbol: string }> = {};

    for (const transfer of response.data.items) {
        const symbol = transfer.contract_ticker_symbol;
        const amount = parseFloat(transfer.delta) / Math.pow(10, transfer.contract_decimals);

        if (!tokenStats[symbol]) {
            tokenStats[symbol] = { in: 0, out: 0, symbol };
        }

        if (transfer.transfer_type === "IN") {
            tokenStats[symbol].in += Math.abs(amount);
        } else {
            tokenStats[symbol].out += Math.abs(amount);
        }
    }

    console.log(`\n--- Transfer Statistics ---\n`);

    for (const [_, stats] of Object.entries(tokenStats)) {
        console.log(`${stats.symbol}:`);
        console.log(`  Total In: ${stats.in.toLocaleString()}`);
        console.log(`  Total Out: ${stats.out.toLocaleString()}`);
        console.log(`  Net: ${(stats.in - stats.out).toLocaleString()}`);
        console.log();
    }
}

// Main execution
async function main() {
    const chain = "eth-mainnet";
    const wallet = "demo.eth";

    // Optionally filter by specific token (USDC)
    const usdcAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";

    await getTokenTransfers(chain, wallet);
    // await getTokenTransfers(chain, wallet, usdcAddress);
    // await getTransfersWithPagination(chain, wallet);
    // await getTransferStats(chain, wallet);
}

main().catch(console.error);

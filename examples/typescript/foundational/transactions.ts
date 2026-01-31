/**
 * GoldRush API - Transactions Example
 * 
 * Demonstrates how to fetch transaction history, transaction details,
 * and transaction summaries for wallet analysis.
 */

import { GoldRushClient } from "@covalenthq/client-sdk";

const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY");

/**
 * Get recent transactions for an address
 */
async function getTransactions(chain: string, walletAddress: string) {
    console.log(`\nFetching transactions for ${walletAddress}...`);

    const response = await client.TransactionService.getTransactionsForAddressV3(
        chain,
        walletAddress,
        {
            pageSize: 10,
            quoteCurrency: "USD",
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Recent Transactions ---\n`);

    for (const tx of response.data.items) {
        const isOutgoing = tx.from_address?.toLowerCase() === walletAddress.toLowerCase();
        const direction = isOutgoing ? "📤 SENT" : "📥 RECEIVED";

        console.log(`${direction} - ${tx.tx_hash.slice(0, 16)}...`);
        console.log(`  From: ${tx.from_address}`);
        console.log(`  To: ${tx.to_address}`);
        console.log(`  Value: ${tx.value} wei`);
        console.log(`  Gas Used: ${tx.gas_spent}`);
        console.log(`  Gas Price: ${tx.gas_price} gwei`);
        console.log(`  Gas Fee: ${tx.pretty_gas_quote || "N/A"}`);
        console.log(`  Status: ${tx.successful ? "✅ Success" : "❌ Failed"}`);
        console.log(`  Block: ${tx.block_height}`);
        console.log(`  Time: ${tx.block_signed_at}`);

        // Show decoded events if available
        if (tx.log_events && tx.log_events.length > 0) {
            console.log(`  Events: ${tx.log_events.length} decoded`);
            for (const event of tx.log_events.slice(0, 2)) {
                console.log(`    - ${event.decoded?.name || "Unknown Event"}`);
            }
        }

        console.log();
    }
}

/**
 * Get detailed information for a single transaction
 */
async function getTransactionDetails(chain: string, txHash: string) {
    console.log(`\nFetching transaction details for ${txHash}...`);

    const response = await client.TransactionService.getTransaction(
        chain,
        txHash,
        {
            quoteCurrency: "USD",
            withDecodedLogs: true,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    const tx = response.data.items[0];

    console.log(`\n--- Transaction Details ---\n`);
    console.log(`Hash: ${tx.tx_hash}`);
    console.log(`Block: ${tx.block_height}`);
    console.log(`Timestamp: ${tx.block_signed_at}`);
    console.log(`From: ${tx.from_address}`);
    console.log(`To: ${tx.to_address}`);
    console.log(`Value: ${tx.value} wei`);
    console.log(`Status: ${tx.successful ? "Success" : "Failed"}`);

    console.log(`\n--- Gas Details ---`);
    console.log(`Gas Limit: ${tx.gas_offered}`);
    console.log(`Gas Used: ${tx.gas_spent}`);
    console.log(`Gas Price: ${tx.gas_price}`);
    console.log(`Gas Fee: ${tx.pretty_gas_quote}`);

    if (tx.log_events && tx.log_events.length > 0) {
        console.log(`\n--- Decoded Events ---`);
        for (const event of tx.log_events) {
            console.log(`\nEvent: ${event.decoded?.name || "Raw Event"}`);
            console.log(`  Contract: ${event.sender_address}`);
            console.log(`  Contract Name: ${event.sender_name}`);

            if (event.decoded?.params) {
                console.log(`  Parameters:`);
                for (const param of event.decoded.params) {
                    console.log(`    ${param.name}: ${param.value}`);
                }
            }
        }
    }
}

/**
 * Get transaction summary for a wallet
 */
async function getTransactionSummary(chain: string, walletAddress: string) {
    console.log(`\nFetching transaction summary for ${walletAddress}...`);

    const response = await client.TransactionService.getTransactionSummary(
        chain,
        walletAddress
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    const summary = response.data.items[0];

    console.log(`\n--- Wallet Summary ---\n`);
    console.log(`Total Transactions: ${summary.total_count}`);
    console.log(`Token Transfers: ${summary.transfer_count}`);

    if (summary.earliest_transaction) {
        console.log(`\nFirst Transaction:`);
        console.log(`  Hash: ${summary.earliest_transaction.tx_hash}`);
        console.log(`  Date: ${summary.earliest_transaction.block_signed_at}`);
    }

    if (summary.latest_transaction) {
        console.log(`\nLatest Transaction:`);
        console.log(`  Hash: ${summary.latest_transaction.tx_hash}`);
        console.log(`  Date: ${summary.latest_transaction.block_signed_at}`);
    }

    if (summary.gas_summary) {
        console.log(`\n--- Gas Summary ---`);
        console.log(`Total Transactions Sent: ${summary.gas_summary.total_sent_count}`);
        console.log(`Total Gas Fees: ${summary.gas_summary.pretty_total_gas_quote}`);
        console.log(`Avg Fee per TX: ${summary.gas_summary.pretty_average_gas_quote_per_tx}`);
    }
}

/**
 * Get transactions for a specific block
 */
async function getBlockTransactions(chain: string, blockHeight: number) {
    console.log(`\nFetching transactions for block ${blockHeight}...`);

    const response = await client.TransactionService.getTransactionsForBlock(
        chain,
        blockHeight,
        {
            pageSize: 10,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Block ${blockHeight} Transactions ---\n`);
    console.log(`Total: ${response.data.items.length} transactions shown`);

    for (const tx of response.data.items.slice(0, 5)) {
        console.log(`\n${tx.tx_hash.slice(0, 16)}...`);
        console.log(`  From: ${tx.from_address?.slice(0, 16)}...`);
        console.log(`  To: ${tx.to_address?.slice(0, 16)}...`);
        console.log(`  Value: ${tx.value}`);
        console.log(`  Gas: ${tx.gas_spent}`);
    }
}

/**
 * Get transactions by time bucket
 */
async function getTimeBucketTransactions(
    chain: string,
    walletAddress: string,
    bucket: string // e.g., "2024-01-15T12:00:00Z"
) {
    console.log(`\nFetching transactions for time bucket ${bucket}...`);

    const response = await client.TransactionService.getTimeBucketTransactionsForAddress(
        chain,
        walletAddress,
        bucket // 15-minute time bucket
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Time Bucket Transactions ---`);
    console.log(`Found: ${response.data.items.length} transactions`);
}

// Main execution
async function main() {
    const chain = "eth-mainnet";
    const wallet = "demo.eth";

    await getTransactions(chain, wallet);
    await getTransactionSummary(chain, wallet);

    // Uncomment to test other functions:
    // await getTransactionDetails(chain, "0x...");
    // await getBlockTransactions(chain, 18500000);
}

main().catch(console.error);

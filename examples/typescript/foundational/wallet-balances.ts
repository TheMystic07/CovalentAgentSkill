/**
 * GoldRush API - Wallet Balances Example
 * 
 * Demonstrates how to fetch token balances for a wallet address
 * including native tokens, ERC20 tokens, and USD values.
 */

import { GoldRushClient } from "@covalenthq/client-sdk";

// Initialize the client with your API key
const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY");

/**
 * Get all token balances for a wallet
 */
async function getWalletBalances(chain: string, walletAddress: string) {
  console.log(`\nFetching balances for ${walletAddress} on ${chain}...`);
  
  const response = await client.BalanceService.getTokenBalancesForWalletAddress(
    chain,
    walletAddress,
    {
      quoteCurrency: "USD",
      noSpam: true, // Filter out spam tokens
    }
  );

  if (response.error) {
    console.error(`Error: ${response.error_message}`);
    return;
  }

  const data = response.data;
  console.log(`\nWallet: ${data.address}`);
  console.log(`Chain: ${data.chain_name} (ID: ${data.chain_id})`);
  console.log(`Updated: ${data.updated_at}`);
  console.log(`\n--- Token Balances ---\n`);

  let totalValue = 0;

  for (const token of data.items) {
    // Calculate human-readable balance
    const balance = parseFloat(token.balance) / Math.pow(10, token.contract_decimals);
    const quote = token.quote || 0;
    totalValue += quote;

    console.log(`${token.contract_ticker_symbol} (${token.contract_name})`);
    console.log(`  Balance: ${balance.toLocaleString()}`);
    console.log(`  Value: ${token.pretty_quote || "$0.00"}`);
    console.log(`  Price: $${token.quote_rate?.toFixed(4) || "N/A"}`);
    console.log(`  Type: ${token.native_token ? "Native" : "ERC20"}`);
    if (token.logo_url) {
      console.log(`  Logo: ${token.logo_url}`);
    }
    console.log();
  }

  console.log(`\n--- Portfolio Summary ---`);
  console.log(`Total Tokens: ${data.items.length}`);
  console.log(`Total Value: $${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`);
}

/**
 * Get historical token balances at a specific block
 */
async function getHistoricalBalances(chain: string, walletAddress: string, blockHeight: number) {
  console.log(`\nFetching historical balances at block ${blockHeight}...`);

  const response = await client.BalanceService.getHistoricalTokenBalancesForWalletAddress(
    chain,
    walletAddress,
    {
      blockHeight,
      quoteCurrency: "USD",
    }
  );

  if (response.error) {
    console.error(`Error: ${response.error_message}`);
    return;
  }

  console.log(`\nHistorical balances at block ${blockHeight}:`);
  for (const token of response.data.items) {
    console.log(`  ${token.contract_ticker_symbol}: ${token.pretty_quote || "$0.00"}`);
  }
}

/**
 * Get historical portfolio value over time
 */
async function getPortfolioHistory(chain: string, walletAddress: string, days: number = 30) {
  console.log(`\nFetching portfolio history for last ${days} days...`);

  const response = await client.BalanceService.getHistoricalPortfolioForWalletAddress(
    chain,
    walletAddress,
    {
      days,
      quoteCurrency: "USD",
    }
  );

  if (response.error) {
    console.error(`Error: ${response.error_message}`);
    return;
  }

  console.log(`\n--- Portfolio History ---\n`);

  for (const item of response.data.items) {
    console.log(`${item.contract_ticker_symbol}:`);
    
    // Show first and last few data points
    const holdings = item.holdings || [];
    if (holdings.length > 0) {
      console.log(`  Earliest: ${holdings[holdings.length - 1]?.timestamp} - ${holdings[holdings.length - 1]?.pretty_quote}`);
      console.log(`  Latest: ${holdings[0]?.timestamp} - ${holdings[0]?.pretty_quote}`);
    }
    console.log();
  }
}

/**
 * Get native token balance only
 */
async function getNativeBalance(chain: string, walletAddress: string) {
  console.log(`\nFetching native token balance...`);

  const response = await client.BalanceService.getNativeTokenBalance(
    chain,
    walletAddress,
    {
      quoteCurrency: "USD",
    }
  );

  if (response.error) {
    console.error(`Error: ${response.error_message}`);
    return;
  }

  const token = response.data.items[0];
  const balance = parseFloat(token.balance) / Math.pow(10, token.contract_decimals);
  
  console.log(`\nNative Token: ${token.contract_ticker_symbol}`);
  console.log(`Balance: ${balance.toLocaleString()}`);
  console.log(`Value: ${token.pretty_quote}`);
}

// Main execution
async function main() {
  const chain = "eth-mainnet";
  const wallet = "demo.eth"; // ENS names resolve automatically

  await getWalletBalances(chain, wallet);
  await getNativeBalance(chain, wallet);
  // await getHistoricalBalances(chain, wallet, 18000000);
  // await getPortfolioHistory(chain, wallet, 7);
}

main().catch(console.error);

# GoldRush API Quick Reference

Quick reference for common API operations.

---

## SDK Installation

```bash
# TypeScript/JavaScript
npm install @covalenthq/client-sdk

# Python
pip install covalent-api-sdk
```

---

## Client Initialization

**TypeScript:**
```typescript
import { GoldRushClient } from "@covalenthq/client-sdk";
const client = new GoldRushClient("YOUR_API_KEY");
```

**Python:**
```python
from covalent import CovalentClient
client = CovalentClient("YOUR_API_KEY")
```

---

## Common Operations Quick Reference

### Balances

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Token Balances | `client.BalanceService.getTokenBalancesForWalletAddress(chain, address)` | `client.balance_service.get_token_balances_for_wallet_address(chain, address)` |
| Native Balance | `client.BalanceService.getNativeTokenBalance(chain, address)` | `client.balance_service.get_native_token_balance(chain, address)` |
| Historical Balances | `client.BalanceService.getHistoricalTokenBalancesForWalletAddress(chain, address, {blockHeight})` | `client.balance_service.get_historical_token_balances_for_wallet_address(chain, address, block_height=N)` |
| Portfolio History | `client.BalanceService.getHistoricalPortfolioForWalletAddress(chain, address, {days})` | `client.balance_service.get_historical_portfolio_for_wallet_address(chain, address, days=30)` |
| Token Transfers | `client.BalanceService.getErc20TransfersForWalletAddress(chain, address)` | `client.balance_service.get_erc20_transfers_for_wallet_address(chain, address)` |
| Token Holders | `client.BalanceService.getTokenHoldersV2ForTokenAddress(chain, tokenAddress)` | `client.balance_service.get_token_holders_v2_for_token_address(chain, token_address)` |

### Transactions

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Recent Transactions | `client.TransactionService.getTransactionsForAddressV3(chain, address)` | `client.transaction_service.get_transactions_for_address_v3(chain, address)` |
| Transaction Details | `client.TransactionService.getTransaction(chain, txHash)` | `client.transaction_service.get_transaction(chain, tx_hash)` |
| Wallet Summary | `client.TransactionService.getTransactionSummary(chain, address)` | `client.transaction_service.get_transaction_summary(chain, address)` |
| Block Transactions | `client.TransactionService.getTransactionsForBlock(chain, blockHeight)` | `client.transaction_service.get_transactions_for_block(chain, block_height)` |

### NFTs

| Operation | TypeScript | Python |
|-----------|------------|--------|
| NFTs for Address | `client.NftService.getNftsForAddress(chain, address)` | `client.nft_service.get_nfts_for_address(chain, address)` |
| NFT Metadata | `client.NftService.getNftMetadataForGivenTokenIdForContract(chain, contract, tokenId)` | `client.nft_service.get_nft_metadata_for_given_token_id_for_contract(chain, contract, token_id)` |
| Check Ownership | `client.NftService.checkOwnershipInNft(chain, address, contract)` | `client.nft_service.check_ownership_in_nft(chain, address, contract)` |
| Collection Traits | `client.NftService.getTraitsForCollection(chain, contract)` | `client.nft_service.get_traits_for_collection(chain, contract)` |
| Floor Price | `client.NftService.getNftMarketFloorPrice(chain, contract)` | `client.nft_service.get_nft_market_floor_price(chain, contract)` |

### Cross-Chain

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Address Activity | `client.BaseService.getAddressActivity(address)` | `client.base_service.get_address_activity(address)` |
| All Chains | `client.BaseService.getAllChains()` | `client.base_service.get_all_chains()` |
| Chain Status | `client.BaseService.getAllChainStatus()` | `client.base_service.get_all_chain_status()` |
| Gas Prices | `client.BaseService.getGasPrices(chain)` | `client.base_service.get_gas_prices(chain)` |

### Security

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Token Approvals | `client.SecurityService.getApprovals(chain, address)` | `client.security_service.get_approvals(chain, address)` |
| NFT Approvals | `client.SecurityService.getNftApprovals(chain, address)` | `client.security_service.get_nft_approvals(chain, address)` |

### Pricing

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Historical Prices | `client.PricingService.getTokenPrices(chain, currency, tokenAddress, {from, to})` | `client.pricing_service.get_token_prices(chain, currency, token_address, from_date, to_date)` |

### Logs/Events

| Operation | TypeScript | Python |
|-----------|------------|--------|
| Logs by Address | `client.BaseService.getLogEventsByAddress(chain, address, {startingBlock, endingBlock})` | `client.base_service.get_log_events_by_address(chain, address, starting_block, ending_block)` |
| Logs by Topic | `client.BaseService.getLogEventsByTopicHash(chain, topic)` | `client.base_service.get_log_events_by_topic_hash(chain, topic)` |

---

## Streaming API (TypeScript Only)

### Initialize with Streaming

```typescript
import { 
  GoldRushClient, 
  StreamingChain, 
  StreamingInterval, 
  StreamingTimeframe 
} from "@covalenthq/client-sdk";

const client = new GoldRushClient(
  "YOUR_API_KEY",
  {},
  {
    onConnecting: () => console.log("Connecting..."),
    onOpened: () => console.log("Connected!"),
    onClosed: () => console.log("Disconnected"),
    onError: (error) => console.error("Error:", error),
  }
);
```

### Available Streams

| Stream | Method |
|--------|--------|
| OHLCV Tokens | `client.StreamingService.subscribeToOHLCVTokens({...}, observer)` |
| OHLCV Pairs | `client.StreamingService.subscribeToOHLCVPairs({...}, observer)` |
| New DEX Pairs | `client.StreamingService.subscribeToNewDEXPairs({...}, observer)` |
| Update Pairs | `client.StreamingService.subscribeToUpdatePairs({...}, observer)` |
| Wallet Activity | `client.StreamingService.subscribeToWalletActivity({...}, observer)` |

---

## Response Handling

**TypeScript:**
```typescript
const response = await client.BalanceService.getTokenBalancesForWalletAddress(chain, address);

if (response.error) {
  console.error(response.error_message);
} else {
  console.log(response.data);
}
```

**Python:**
```python
response = client.balance_service.get_token_balances_for_wallet_address(chain, address)

if response.error:
    print(response.error_message)
else:
    print(response.data)
```

---

## Common Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `chain_name` / `chain` | Blockchain identifier | `eth-mainnet`, `base-mainnet` |
| `wallet_address` / `address` | Wallet address, ENS, or domain | `0x...`, `vitalik.eth` |
| `quote_currency` | Fiat currency for prices | `USD`, `EUR`, `GBP` |
| `no_spam` | Filter spam tokens | `true` / `True` |
| `page_size` | Results per page | `10`, `100` |
| `block_height` | Specific block number | `18000000` |

---

## Supported Quote Currencies

USD, CAD, EUR, SGD, INR, JPY, VND, CNY, KRW, RUB, TRY, NGN, ARS, AUD, CHF, GBP

---

## Resources

- [GoldRush Documentation](https://goldrush.dev/docs)
- [API Reference](https://goldrush.dev/docs/api-reference)
- [Supported Chains](https://goldrush.dev/chains)
- [Get API Key](https://goldrush.dev/platform/auth/register/)

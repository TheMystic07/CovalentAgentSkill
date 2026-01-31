# Supported Chains Reference

This document lists the chain identifiers used with the GoldRush API.

## Mainnet Chains

| Chain | Name | Chain ID | Symbol |
|-------|------|----------|--------|
| Ethereum | `eth-mainnet` | 1 | ETH |
| Polygon | `matic-mainnet` | 137 | MATIC |
| Arbitrum One | `arbitrum-mainnet` | 42161 | ETH |
| Optimism | `optimism-mainnet` | 10 | ETH |
| Base | `base-mainnet` | 8453 | ETH |
| BNB Smart Chain | `bsc-mainnet` | 56 | BNB |
| Avalanche C-Chain | `avalanche-mainnet` | 43114 | AVAX |
| Fantom | `fantom-mainnet` | 250 | FTM |
| Cronos | `cronos-mainnet` | 25 | CRO |
| Gnosis | `gnosis-mainnet` | 100 | xDAI |
| Celo | `celo-mainnet` | 42220 | CELO |
| Moonbeam | `moonbeam-mainnet` | 1284 | GLMR |
| Moonriver | `moonriver-mainnet` | 1285 | MOVR |
| Aurora | `aurora-mainnet` | 1313161554 | ETH |
| zkSync Era | `zksync-mainnet` | 324 | ETH |
| Polygon zkEVM | `polygon-zkevm-mainnet` | 1101 | ETH |
| Linea | `linea-mainnet` | 59144 | ETH |
| Scroll | `scroll-mainnet` | 534352 | ETH |
| Mantle | `mantle-mainnet` | 5000 | MNT |
| Metis | `metis-mainnet` | 1088 | METIS |
| Solana | `solana-mainnet` | N/A | SOL |

## Layer 2 / Rollups

| Chain | Name | Chain ID | Base Layer |
|-------|------|----------|------------|
| Arbitrum One | `arbitrum-mainnet` | 42161 | Ethereum |
| Arbitrum Nova | `arbitrum-nova-mainnet` | 42170 | Ethereum |
| Optimism | `optimism-mainnet` | 10 | Ethereum |
| Base | `base-mainnet` | 8453 | Ethereum |
| zkSync Era | `zksync-mainnet` | 324 | Ethereum |
| Polygon zkEVM | `polygon-zkevm-mainnet` | 1101 | Ethereum |
| Linea | `linea-mainnet` | 59144 | Ethereum |
| Scroll | `scroll-mainnet` | 534352 | Ethereum |
| Blast | `blast-mainnet` | 81457 | Ethereum |
| Mode | `mode-mainnet` | 34443 | Ethereum |

## Streaming API Supported Chains

The Streaming API (real-time WebSocket) supports these chains:

| Chain | Enum Value | Supported DEXes |
|-------|------------|-----------------|
| Base | `BASE_MAINNET` | UNISWAP_V2, UNISWAP_V3, VIRTUALS_V2, CLANKER |
| Solana | `SOLANA_MAINNET` | RAYDIUM_AMM, RAYDIUM_CPMM, PUMP_FUN, PUMP_FUN_AMM, MOONSHOT, RAYDIUM_LAUNCH_LAB, METEORA_DAMM, METEORA_DLMM, METEORA_DBC |
| Ethereum | `ETH_MAINNET` | UNISWAP_V2, UNISWAP_V3 |
| BSC | `BSC_MAINNET` | PANCAKESWAP_V2, PANCAKESWAP_V3 |
| Sonic | `SONIC_MAINNET` | SHADOW_V2, SHADOW_V3 |
| Monad | `MONAD_MAINNET` | OCTOSWAP_V2, OCTOSWAP_V3 |
| HyperEVM | `HYPEREVM_MAINNET` | PROJECT_X |

## Bitcoin Support

Bitcoin addresses are supported with specific endpoints:

| Address Type | Description |
|--------------|-------------|
| xpub/ypub/zpub | HD wallet extended public keys |
| Non-HD addresses | Standard Bitcoin addresses |

Use `bitcoin-mainnet` for Bitcoin chain queries.

## Programmatic Chain Retrieval

To get the full list of supported chains programmatically:

**TypeScript:**
```typescript
const response = await client.BaseService.getAllChains();
const chains = response.data.items;

for (const chain of chains) {
  console.log(`${chain.name}: ${chain.label} (${chain.chain_id})`);
}
```

**Python:**
```python
response = client.base_service.get_all_chains()

for chain in response.data.items:
    print(f"{chain.name}: {chain.label} ({chain.chain_id})")
```

## Chain Status

Check synchronization status for all chains:

**TypeScript:**
```typescript
const response = await client.BaseService.getAllChainStatus();

for (const chain of response.data.items) {
  const progress = (chain.synced_block_height / chain.chain_tip_height) * 100;
  console.log(`${chain.name}: ${progress.toFixed(2)}% synced`);
}
```

## Notes

- Chain names are case-insensitive in most cases
- ENS domains (`.eth`), Lens handles (`@lens`), and Unstoppable Domains resolve automatically
- Testnet chains are available by replacing `mainnet` with the testnet name (e.g., `eth-sepolia`, `base-sepolia`)
- For the complete and up-to-date list, visit [GoldRush Chains](https://goldrush.dev/chains)

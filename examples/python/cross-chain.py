"""
GoldRush API - Cross-Chain Examples (Python)

Demonstrates multichain capabilities including address activity
detection, cross-chain balances, and chain information.
"""

import os
from covalent import CovalentClient

# Initialize the client
client = CovalentClient(os.environ.get("GOLDRUSH_API_KEY", "YOUR_API_KEY"))


def get_address_activity(wallet_address: str) -> None:
    """
    Get activity across all chains for an address.
    Useful to find which chains a wallet has been active on.
    """
    print(f"\nFinding activity for {wallet_address} across all chains...")
    
    response = client.base_service.get_address_activity(wallet_address)
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Multi-Chain Activity ---\n")
    print(f"Wallet: {response.data.address}")
    print(f"Updated: {response.data.updated_at}")
    print(f"\nActive on {len(response.data.items)} chains:\n")
    
    mainnets = []
    testnets = []
    
    for chain in response.data.items:
        print(f"🔗 {chain.name}")
        print(f"   Chain ID: {chain.chain_id}")
        print(f"   Category: {chain.category_label}")
        print(f"   Last Seen: {chain.last_seen_at}")
        print(f"   Testnet: {'Yes' if chain.is_testnet else 'No'}")
        if chain.logo_url:
            print(f"   Logo: {chain.logo_url}")
        print()
        
        if chain.is_testnet:
            testnets.append(chain)
        else:
            mainnets.append(chain)
    
    print("--- Summary ---")
    print(f"Mainnets: {len(mainnets)}")
    print(f"Testnets: {len(testnets)}")


def get_multichain_balances(wallet_address: str, chains: list) -> None:
    """Get token balances across multiple chains."""
    print(f"\nFetching balances across {len(chains)} chains...")
    
    all_balances = {}
    total_value_usd = 0
    
    for chain in chains:
        response = client.balance_service.get_token_balances_for_wallet_address(
            chain,
            wallet_address,
            quote_currency="USD",
            no_spam=True
        )
        
        if not response.error and len(response.data.items) > 0:
            all_balances[chain] = response.data.items
            
            # Sum up values
            for token in response.data.items:
                total_value_usd += token.quote or 0
    
    print("\n--- Multi-Chain Portfolio ---\n")
    
    for chain, tokens in all_balances.items():
        chain_total = sum(t.quote or 0 for t in tokens)
        print(f"\n🔗 {chain.upper()}")
        print(f"   Total Value: ${chain_total:,.2f}")
        print(f"   Tokens: {len(tokens)}")
        
        # Show top 3 tokens by value
        sorted_tokens = sorted(tokens, key=lambda t: t.quote or 0, reverse=True)
        for token in sorted_tokens[:3]:
            print(f"     {token.contract_ticker_symbol}: {token.pretty_quote or '$0.00'}")
    
    print("\n--- Portfolio Total ---")
    print(f"Total Value: ${total_value_usd:,.2f}")


def get_all_chains() -> None:
    """Get all supported chains."""
    print("\nFetching all supported chains...")
    
    response = client.base_service.get_all_chains()
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Supported Chains ---\n")
    print(f"Total: {len(response.data.items)} chains\n")
    
    # Group by category
    categories = {}
    
    for chain in response.data.items:
        category = chain.category_label or "Other"
        if category not in categories:
            categories[category] = []
        categories[category].append(chain)
    
    for category, chains in categories.items():
        print(f"\n📁 {category}")
        for chain in chains[:5]:
            print(f"   {chain.name} ({chain.chain_id}) - {chain.label}")
        if len(chains) > 5:
            print(f"   ... and {len(chains) - 5} more")


def get_chain_status() -> None:
    """Get chain synchronization status."""
    print("\nFetching chain status...")
    
    response = client.base_service.get_all_chain_status()
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Chain Sync Status ---\n")
    
    for chain in response.data.items[:10]:
        synced = chain.synced_block_height or 0
        tip = chain.chain_tip_height or 1
        synced_percent = (synced / tip) * 100 if tip > 0 else 0
        
        print(f"{chain.name}:")
        print(f"  Synced: {synced:,}")
        print(f"  Tip: {tip:,}")
        print(f"  Progress: {synced_percent:.2f}%")
        print()


def get_multichain_gas_prices(chains: list) -> None:
    """Get gas prices for multiple chains."""
    print("\nFetching gas prices across chains...")
    
    print("\n--- Gas Prices ---\n")
    
    for chain in chains:
        response = client.base_service.get_gas_prices(chain)
        
        if not response.error and len(response.data.items) > 0:
            print(f"🔗 {chain}:")
            for price_level in response.data.items:
                print(f"   {price_level.interval}: {price_level.gas_price} gwei")
                print(f"      Pretty: {price_level.pretty_gas_price}")
            print()


def get_multichain_tx_summary(wallet_address: str, chains: list) -> None:
    """Aggregate transaction counts across chains."""
    print("\nFetching transaction summary across chains...")
    
    total_tx_count = 0
    total_gas_spent = 0
    chain_summaries = {}
    
    for chain in chains:
        response = client.transaction_service.get_transaction_summary(
            chain,
            wallet_address
        )
        
        if not response.error and len(response.data.items) > 0:
            summary = response.data.items[0]
            total_tx_count += summary.total_count or 0
            
            if summary.gas_summary:
                total_gas_spent += summary.gas_summary.total_gas_quote or 0
            
            chain_summaries[chain] = {
                "tx_count": summary.total_count,
                "gas_spent": summary.gas_summary.pretty_total_gas_quote if summary.gas_summary else "N/A",
                "first_tx": summary.earliest_transaction.block_signed_at if summary.earliest_transaction else None,
                "last_tx": summary.latest_transaction.block_signed_at if summary.latest_transaction else None,
            }
    
    print("\n--- Multi-Chain Transaction Summary ---\n")
    print(f"Wallet: {wallet_address}")
    print(f"Total Transactions: {total_tx_count}")
    print(f"Total Gas Spent: ${total_gas_spent:,.2f}")
    
    print("\nBy Chain:")
    for chain, summary in chain_summaries.items():
        print(f"\n🔗 {chain}:")
        print(f"   Transactions: {summary['tx_count']}")
        print(f"   Gas Spent: {summary['gas_spent']}")
        print(f"   First TX: {summary['first_tx'] or 'N/A'}")
        print(f"   Last TX: {summary['last_tx'] or 'N/A'}")


def get_resolved_address(name: str) -> None:
    """Resolve ENS, RNS, or Unstoppable Domain to address."""
    print(f"\nResolving {name}...")
    
    response = client.base_service.get_resolved_address(name)
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print(f"\n{name} => {response.data.address}")


def get_block_info(chain: str, block_height: int) -> None:
    """Get information about a specific block."""
    print(f"\nFetching block {block_height} info...")
    
    response = client.base_service.get_block(chain, block_height)
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    block = response.data.items[0]
    
    print("\n--- Block Info ---\n")
    print(f"Height: {block.height}")
    print(f"Hash: {block.block_hash}")
    print(f"Signed at: {block.signed_at}")
    print(f"Gas Used: {block.gas_used}")
    print(f"Gas Limit: {block.gas_limit}")


def get_logs(chain: str, contract_address: str, start_block: int, end_block: int) -> None:
    """Get event logs for a contract."""
    print(f"\nFetching logs for {contract_address}...")
    
    response = client.base_service.get_log_events_by_address(
        chain,
        contract_address,
        starting_block=start_block,
        ending_block=end_block,
        page_size=10
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Event Logs ---\n")
    
    for log in response.data.items[:5]:
        event_name = log.decoded.name if log.decoded else "Unknown"
        print(f"Event: {event_name}")
        print(f"  TX: {log.tx_hash}")
        print(f"  Block: {log.block_height}")
        if log.decoded and log.decoded.params:
            print("  Params:")
            for param in log.decoded.params[:3]:
                print(f"    {param.name}: {param.value}")
        print()


def main():
    wallet = "demo.eth"
    popular_chains = [
        "eth-mainnet",
        "matic-mainnet",
        "arbitrum-mainnet",
        "optimism-mainnet",
        "base-mainnet",
    ]
    
    # Discover which chains the wallet is active on
    get_address_activity(wallet)
    
    # Get balances across multiple chains
    get_multichain_balances(wallet, popular_chains)
    
    # Uncomment to test other functions:
    # get_all_chains()
    # get_chain_status()
    # get_multichain_gas_prices(popular_chains)
    # get_multichain_tx_summary(wallet, popular_chains)
    # get_resolved_address("vitalik.eth")


if __name__ == "__main__":
    main()

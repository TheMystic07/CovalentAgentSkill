"""
GoldRush API - Wallet Balances Example (Python)

Demonstrates how to fetch token balances for a wallet address
including native tokens, ERC20 tokens, and USD values.
"""

import os
from covalent import CovalentClient

# Initialize the client with your API key
client = CovalentClient(os.environ.get("GOLDRUSH_API_KEY", "YOUR_API_KEY"))


def get_wallet_balances(chain: str, wallet_address: str) -> None:
    """Get all token balances for a wallet."""
    print(f"\nFetching balances for {wallet_address} on {chain}...")
    
    response = client.balance_service.get_token_balances_for_wallet_address(
        chain,
        wallet_address,
        quote_currency="USD",
        no_spam=True  # Filter out spam tokens
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    data = response.data
    print(f"\nWallet: {data.address}")
    print(f"Chain: {data.chain_name} (ID: {data.chain_id})")
    print(f"Updated: {data.updated_at}")
    print("\n--- Token Balances ---\n")
    
    total_value = 0
    
    for token in data.items:
        # Calculate human-readable balance
        balance = int(token.balance) / (10 ** token.contract_decimals)
        quote = token.quote or 0
        total_value += quote
        
        print(f"{token.contract_ticker_symbol} ({token.contract_name})")
        print(f"  Balance: {balance:,.4f}")
        print(f"  Value: {token.pretty_quote or '$0.00'}")
        print(f"  Price: ${token.quote_rate:.4f}" if token.quote_rate else "  Price: N/A")
        print(f"  Type: {'Native' if token.native_token else 'ERC20'}")
        print()
    
    print("\n--- Portfolio Summary ---")
    print(f"Total Tokens: {len(data.items)}")
    print(f"Total Value: ${total_value:,.2f}")


def get_historical_balances(chain: str, wallet_address: str, block_height: int) -> None:
    """Get historical token balances at a specific block."""
    print(f"\nFetching historical balances at block {block_height}...")
    
    response = client.balance_service.get_historical_token_balances_for_wallet_address(
        chain,
        wallet_address,
        block_height=block_height,
        quote_currency="USD"
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print(f"\nHistorical balances at block {block_height}:")
    for token in response.data.items:
        print(f"  {token.contract_ticker_symbol}: {token.pretty_quote or '$0.00'}")


def get_portfolio_history(chain: str, wallet_address: str, days: int = 30) -> None:
    """Get historical portfolio value over time."""
    print(f"\nFetching portfolio history for last {days} days...")
    
    response = client.balance_service.get_historical_portfolio_for_wallet_address(
        chain,
        wallet_address,
        days=days,
        quote_currency="USD"
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Portfolio History ---\n")
    
    for item in response.data.items:
        print(f"{item.contract_ticker_symbol}:")
        holdings = item.holdings or []
        if holdings:
            print(f"  Earliest: {holdings[-1].timestamp} - {holdings[-1].pretty_quote}")
            print(f"  Latest: {holdings[0].timestamp} - {holdings[0].pretty_quote}")
        print()


def get_native_balance(chain: str, wallet_address: str) -> None:
    """Get native token balance only."""
    print("\nFetching native token balance...")
    
    response = client.balance_service.get_native_token_balance(
        chain,
        wallet_address,
        quote_currency="USD"
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    token = response.data.items[0]
    balance = int(token.balance) / (10 ** token.contract_decimals)
    
    print(f"\nNative Token: {token.contract_ticker_symbol}")
    print(f"Balance: {balance:,.4f}")
    print(f"Value: {token.pretty_quote}")


def get_token_transfers(chain: str, wallet_address: str, contract_address: str = None) -> None:
    """Get ERC20 token transfers for a wallet."""
    print(f"\nFetching token transfers for {wallet_address}...")
    
    response = client.balance_service.get_erc20_transfers_for_wallet_address(
        chain,
        wallet_address,
        contract_address=contract_address,
        quote_currency="USD",
        page_size=10
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Token Transfers ---\n")
    
    for transfer in response.data.items:
        direction = "📥 IN" if transfer.transfer_type == "IN" else "📤 OUT"
        amount = abs(int(transfer.delta)) / (10 ** transfer.contract_decimals)
        
        print(f"{direction} {amount:,.4f} {transfer.contract_ticker_symbol}")
        print(f"  TX: {transfer.tx_hash}")
        print(f"  From: {transfer.from_address}")
        print(f"  To: {transfer.to_address}")
        print(f"  Value: {transfer.pretty_delta_quote or 'N/A'}")
        print(f"  Block: {transfer.block_height}")
        print()


def get_token_holders(chain: str, token_address: str) -> None:
    """Get token holders for a specific token."""
    print(f"\nFetching token holders for {token_address}...")
    
    response = client.balance_service.get_token_holders_v2_for_token_address(
        chain,
        token_address,
        page_size=10
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Token Holders ---\n")
    
    for holder in response.data.items:
        balance = int(holder.balance) / (10 ** holder.contract_decimals)
        print(f"  {holder.address}: {balance:,.4f}")


def main():
    chain = "eth-mainnet"
    wallet = "demo.eth"  # ENS names resolve automatically
    
    get_wallet_balances(chain, wallet)
    get_native_balance(chain, wallet)
    # get_historical_balances(chain, wallet, 18000000)
    # get_portfolio_history(chain, wallet, 7)
    # get_token_transfers(chain, wallet)


if __name__ == "__main__":
    main()

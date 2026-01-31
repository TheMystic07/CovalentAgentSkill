"""
GoldRush API - Transactions Example (Python)

Demonstrates how to fetch transaction history, transaction details,
and transaction summaries for wallet analysis.
"""

import os
from covalent import CovalentClient

# Initialize the client
client = CovalentClient(os.environ.get("GOLDRUSH_API_KEY", "YOUR_API_KEY"))


def get_transactions(chain: str, wallet_address: str) -> None:
    """Get recent transactions for an address."""
    print(f"\nFetching transactions for {wallet_address}...")
    
    response = client.transaction_service.get_transactions_for_address_v3(
        chain,
        wallet_address,
        page_size=10,
        quote_currency="USD"
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Recent Transactions ---\n")
    
    for tx in response.data.items:
        is_outgoing = tx.from_address and tx.from_address.lower() == wallet_address.lower()
        direction = "📤 SENT" if is_outgoing else "📥 RECEIVED"
        
        print(f"{direction} - {tx.tx_hash[:16]}...")
        print(f"  From: {tx.from_address}")
        print(f"  To: {tx.to_address}")
        print(f"  Value: {tx.value} wei")
        print(f"  Gas Used: {tx.gas_spent}")
        print(f"  Gas Price: {tx.gas_price} gwei")
        print(f"  Gas Fee: {tx.pretty_gas_quote or 'N/A'}")
        print(f"  Status: {'✅ Success' if tx.successful else '❌ Failed'}")
        print(f"  Block: {tx.block_height}")
        print(f"  Time: {tx.block_signed_at}")
        
        # Show decoded events if available
        if tx.log_events and len(tx.log_events) > 0:
            print(f"  Events: {len(tx.log_events)} decoded")
            for event in tx.log_events[:2]:
                event_name = event.decoded.name if event.decoded else "Unknown Event"
                print(f"    - {event_name}")
        
        print()


def get_transaction_details(chain: str, tx_hash: str) -> None:
    """Get detailed information for a single transaction."""
    print(f"\nFetching transaction details for {tx_hash}...")
    
    response = client.transaction_service.get_transaction(
        chain,
        tx_hash,
        quote_currency="USD"
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    tx = response.data.items[0]
    
    print("\n--- Transaction Details ---\n")
    print(f"Hash: {tx.tx_hash}")
    print(f"Block: {tx.block_height}")
    print(f"Timestamp: {tx.block_signed_at}")
    print(f"From: {tx.from_address}")
    print(f"To: {tx.to_address}")
    print(f"Value: {tx.value} wei")
    print(f"Status: {'Success' if tx.successful else 'Failed'}")
    
    print("\n--- Gas Details ---")
    print(f"Gas Limit: {tx.gas_offered}")
    print(f"Gas Used: {tx.gas_spent}")
    print(f"Gas Price: {tx.gas_price}")
    print(f"Gas Fee: {tx.pretty_gas_quote}")
    
    if tx.log_events and len(tx.log_events) > 0:
        print("\n--- Decoded Events ---")
        for event in tx.log_events:
            event_name = event.decoded.name if event.decoded else "Raw Event"
            print(f"\nEvent: {event_name}")
            print(f"  Contract: {event.sender_address}")
            print(f"  Contract Name: {event.sender_name}")
            
            if event.decoded and event.decoded.params:
                print("  Parameters:")
                for param in event.decoded.params:
                    print(f"    {param.name}: {param.value}")


def get_transaction_summary(chain: str, wallet_address: str) -> None:
    """Get transaction summary for a wallet."""
    print(f"\nFetching transaction summary for {wallet_address}...")
    
    response = client.transaction_service.get_transaction_summary(
        chain,
        wallet_address
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    summary = response.data.items[0]
    
    print("\n--- Wallet Summary ---\n")
    print(f"Total Transactions: {summary.total_count}")
    print(f"Token Transfers: {summary.transfer_count}")
    
    if summary.earliest_transaction:
        print("\nFirst Transaction:")
        print(f"  Hash: {summary.earliest_transaction.tx_hash}")
        print(f"  Date: {summary.earliest_transaction.block_signed_at}")
    
    if summary.latest_transaction:
        print("\nLatest Transaction:")
        print(f"  Hash: {summary.latest_transaction.tx_hash}")
        print(f"  Date: {summary.latest_transaction.block_signed_at}")
    
    if summary.gas_summary:
        print("\n--- Gas Summary ---")
        print(f"Total Transactions Sent: {summary.gas_summary.total_sent_count}")
        print(f"Total Gas Fees: {summary.gas_summary.pretty_total_gas_quote}")
        print(f"Avg Fee per TX: {summary.gas_summary.pretty_average_gas_quote_per_tx}")


def get_block_transactions(chain: str, block_height: int) -> None:
    """Get transactions for a specific block."""
    print(f"\nFetching transactions for block {block_height}...")
    
    response = client.transaction_service.get_transactions_for_block(
        chain,
        block_height,
        page_size=10
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print(f"\n--- Block {block_height} Transactions ---\n")
    print(f"Total: {len(response.data.items)} transactions shown")
    
    for tx in response.data.items[:5]:
        print(f"\n{tx.tx_hash[:16]}...")
        print(f"  From: {tx.from_address[:16]}..." if tx.from_address else "  From: N/A")
        print(f"  To: {tx.to_address[:16]}..." if tx.to_address else "  To: N/A")
        print(f"  Value: {tx.value}")
        print(f"  Gas: {tx.gas_spent}")


def get_all_transactions_paginated(chain: str, wallet_address: str) -> None:
    """Get all transactions with pagination support."""
    print(f"\nFetching transactions with pagination...")
    
    response = client.transaction_service.get_all_transactions_for_address_by_page(
        chain,
        wallet_address,
        page_size=5
    )
    
    page_num = 1
    
    while not response.error and len(response.data.items) > 0:
        print(f"\n--- Page {page_num} ---")
        
        for tx in response.data.items:
            print(f"TX: {tx.tx_hash[:16]}... | Value: {tx.value}")
        
        # Check if there are more pages
        if not hasattr(response.data, 'pagination') or not response.data.pagination.has_more:
            break
        
        # Limit to 3 pages for demo
        if page_num >= 3:
            print("\n(Stopping at page 3 for demo)")
            break
        
        # Get next page using the helper method
        response = response.data.next()
        page_num += 1


def main():
    chain = "eth-mainnet"
    wallet = "demo.eth"
    
    get_transactions(chain, wallet)
    get_transaction_summary(chain, wallet)
    
    # Uncomment to test other functions:
    # get_transaction_details(chain, "0x...")
    # get_block_transactions(chain, 18500000)
    # get_all_transactions_paginated(chain, wallet)


if __name__ == "__main__":
    main()

"""
GoldRush API - NFT Examples (Python)

Demonstrates how to fetch NFT data including ownership,
metadata, traits, and market data.
"""

import os
from covalent import CovalentClient

# Initialize the client
client = CovalentClient(os.environ.get("GOLDRUSH_API_KEY", "YOUR_API_KEY"))


def get_nfts_for_address(chain: str, wallet_address: str) -> None:
    """Get all NFTs owned by an address."""
    print(f"\nFetching NFTs for {wallet_address}...")
    
    response = client.nft_service.get_nfts_for_address(
        chain,
        wallet_address,
        with_uncached=True
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- NFT Holdings ---\n")
    
    for collection in response.data.items:
        print(f"📁 Collection: {collection.contract_name}")
        print(f"   Contract: {collection.contract_address}")
        print(f"   Type: {', '.join(collection.supports_erc) if collection.supports_erc else 'Unknown'}")
        
        if collection.nft_data:
            print("   NFTs:")
            for nft in collection.nft_data[:3]:
                print(f"\n   🎨 Token ID: {nft.token_id}")
                if nft.external_data:
                    print(f"      Name: {nft.external_data.name}")
                    desc = nft.external_data.description
                    if desc:
                        print(f"      Description: {desc[:50]}...")
                    image = nft.external_data.image_256 or nft.external_data.image
                    print(f"      Image: {image}")
        print()


def get_nft_metadata(chain: str, contract_address: str, token_id: str) -> None:
    """Get NFT metadata for a specific token."""
    print(f"\nFetching metadata for token {token_id}...")
    
    response = client.nft_service.get_nft_metadata_for_given_token_id_for_contract(
        chain,
        contract_address,
        token_id,
        with_uncached=True
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    nft = response.data.items[0]
    metadata = nft.nft_data[0] if nft.nft_data else None
    
    print("\n--- NFT Metadata ---\n")
    print(f"Collection: {nft.contract_name}")
    print(f"Contract: {nft.contract_address}")
    
    if metadata:
        print(f"Token ID: {metadata.token_id}")
        
        if metadata.external_data:
            print("\nExternal Data:")
            print(f"  Name: {metadata.external_data.name}")
            print(f"  Description: {metadata.external_data.description}")
            print(f"  Image: {metadata.external_data.image}")
            print(f"  Animation: {metadata.external_data.animation_url or 'N/A'}")
            
            if metadata.external_data.attributes:
                print("\n  Attributes:")
                for attr in metadata.external_data.attributes:
                    print(f"    {attr.trait_type}: {attr.value}")


def check_nft_ownership(chain: str, wallet_address: str, collection_contract: str) -> None:
    """Check NFT ownership in a collection."""
    print(f"\nChecking ownership in collection {collection_contract}...")
    
    response = client.nft_service.check_ownership_in_nft(
        chain,
        wallet_address,
        collection_contract
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    data = response.data.items[0]
    
    print("\n--- Ownership Check ---\n")
    print(f"Collection: {data.contract_name}")
    print(f"Owner: {wallet_address}")
    
    if data.nft_data and len(data.nft_data) > 0:
        print(f"Owns: {len(data.nft_data)} NFT(s)")
        for nft in data.nft_data:
            print(f"  - Token ID: {nft.token_id}")
    else:
        print("Does not own any NFTs in this collection")


def get_collection_traits(chain: str, collection_contract: str) -> None:
    """Get collection traits/attributes."""
    print(f"\nFetching traits for collection {collection_contract}...")
    
    response = client.nft_service.get_traits_for_collection(
        chain,
        collection_contract
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Collection Traits ---\n")
    
    for trait in response.data.items:
        print(f"{trait.name}:")
        if trait.values:
            for value in trait.values[:5]:
                print(f"  - {value.value}: {value.count} items")
            if len(trait.values) > 5:
                print(f"  ... and {len(trait.values) - 5} more")
        print()


def get_nft_transactions(chain: str, collection_contract: str, token_id: str) -> None:
    """Get NFT transaction history for a token."""
    print(f"\nFetching transaction history for token {token_id}...")
    
    response = client.nft_service.get_nft_transactions_for_contract_token_id(
        chain,
        collection_contract,
        token_id
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- NFT Transaction History ---\n")
    
    for tx in response.data.items:
        print(f"TX: {tx.tx_hash}")
        print(f"  From: {tx.from_address}")
        print(f"  To: {tx.to_address}")
        print(f"  Block: {tx.block_height}")
        print(f"  Time: {tx.block_signed_at}")
        print()


def get_nft_floor_price(chain: str, collection_contract: str) -> None:
    """Get NFT market floor price history."""
    print("\nFetching floor price history...")
    
    response = client.nft_service.get_nft_market_floor_price(
        chain,
        collection_contract,
        days=30
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Floor Price History ---\n")
    
    for item in response.data.items[:10]:
        print(f"{item.date}: {item.floor_price_quote} ETH (~${item.floor_price_usd_quote})")


def get_nft_market_volume(chain: str, collection_contract: str) -> None:
    """Get NFT market sales volume."""
    print("\nFetching market volume...")
    
    response = client.nft_service.get_nft_market_volume(
        chain,
        collection_contract,
        days=30
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- Market Volume History ---\n")
    
    for item in response.data.items[:10]:
        print(f"{item.date}: {item.volume_quote} ETH (~${item.volume_usd_quote})")


def get_chain_collections(chain: str) -> None:
    """Get NFT collections available on a chain."""
    print(f"\nFetching NFT collections on {chain}...")
    
    response = client.nft_service.get_chain_collections(
        chain,
        page_size=10
    )
    
    if response.error:
        print(f"Error: {response.error_message}")
        return
    
    print("\n--- NFT Collections ---\n")
    
    for collection in response.data.items:
        print(f"📁 {collection.contract_name}")
        print(f"   Contract: {collection.contract_address}")
        print(f"   Symbol: {collection.contract_ticker_symbol}")
        print()


def main():
    chain = "eth-mainnet"
    wallet = "demo.eth"
    
    # Example: Bored Ape Yacht Club
    bayc_contract = "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D"
    
    get_nfts_for_address(chain, wallet)
    
    # Uncomment to test other functions:
    # get_nft_metadata(chain, bayc_contract, "1234")
    # check_nft_ownership(chain, wallet, bayc_contract)
    # get_collection_traits(chain, bayc_contract)
    # get_nft_floor_price(chain, bayc_contract)
    # get_chain_collections(chain)


if __name__ == "__main__":
    main()

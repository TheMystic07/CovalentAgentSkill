/**
 * GoldRush API - NFT Examples
 * 
 * Demonstrates how to fetch NFT data including ownership,
 * metadata, traits, and market data.
 */

import { GoldRushClient } from "@covalenthq/client-sdk";

const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY || "YOUR_API_KEY");

/**
 * Get all NFTs owned by an address
 */
async function getNftsForAddress(chain: string, walletAddress: string) {
    console.log(`\nFetching NFTs for ${walletAddress}...`);

    const response = await client.NftService.getNftsForAddress(
        chain,
        walletAddress,
        {
            withUncached: true, // Include uncached NFTs
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- NFT Holdings ---\n`);

    for (const collection of response.data.items) {
        console.log(`📁 Collection: ${collection.contract_name}`);
        console.log(`   Contract: ${collection.contract_address}`);
        console.log(`   Type: ${collection.supports_erc?.join(", ")}`);

        if (collection.nft_data && collection.nft_data.length > 0) {
            console.log(`   NFTs:`);
            for (const nft of collection.nft_data.slice(0, 3)) {
                console.log(`\n   🎨 Token ID: ${nft.token_id}`);
                if (nft.external_data) {
                    console.log(`      Name: ${nft.external_data.name}`);
                    console.log(`      Description: ${nft.external_data.description?.slice(0, 50)}...`);
                    console.log(`      Image: ${nft.external_data.image_256 || nft.external_data.image}`);
                }
            }
        }
        console.log();
    }
}

/**
 * Get NFT metadata for a specific token
 */
async function getNftMetadata(
    chain: string,
    contractAddress: string,
    tokenId: string
) {
    console.log(`\nFetching metadata for token ${tokenId}...`);

    const response = await client.NftService.getNftMetadataForGivenTokenIdForContract(
        chain,
        contractAddress,
        tokenId,
        {
            withUncached: true,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    const nft = response.data.items[0];
    const metadata = nft.nft_data?.[0];

    console.log(`\n--- NFT Metadata ---\n`);
    console.log(`Collection: ${nft.contract_name}`);
    console.log(`Contract: ${nft.contract_address}`);
    console.log(`Token ID: ${metadata?.token_id}`);

    if (metadata?.external_data) {
        console.log(`\nExternal Data:`);
        console.log(`  Name: ${metadata.external_data.name}`);
        console.log(`  Description: ${metadata.external_data.description}`);
        console.log(`  Image: ${metadata.external_data.image}`);
        console.log(`  Animation: ${metadata.external_data.animation_url || "N/A"}`);

        if (metadata.external_data.attributes) {
            console.log(`\n  Attributes:`);
            for (const attr of metadata.external_data.attributes) {
                console.log(`    ${attr.trait_type}: ${attr.value}`);
            }
        }
    }
}

/**
 * Check NFT ownership in a collection
 */
async function checkNftOwnership(
    chain: string,
    walletAddress: string,
    collectionContract: string
) {
    console.log(`\nChecking ownership in collection ${collectionContract}...`);

    const response = await client.NftService.checkOwnershipInNft(
        chain,
        walletAddress,
        collectionContract
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    const data = response.data.items[0];

    console.log(`\n--- Ownership Check ---\n`);
    console.log(`Collection: ${data.contract_name}`);
    console.log(`Owner: ${walletAddress}`);

    if (data.nft_data && data.nft_data.length > 0) {
        console.log(`Owns: ${data.nft_data.length} NFT(s)`);
        for (const nft of data.nft_data) {
            console.log(`  - Token ID: ${nft.token_id}`);
        }
    } else {
        console.log(`Does not own any NFTs in this collection`);
    }
}

/**
 * Get collection traits/attributes
 */
async function getCollectionTraits(chain: string, collectionContract: string) {
    console.log(`\nFetching traits for collection ${collectionContract}...`);

    const response = await client.NftService.getTraitsForCollection(
        chain,
        collectionContract
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Collection Traits ---\n`);

    for (const trait of response.data.items) {
        console.log(`${trait.name}:`);
        if (trait.values) {
            for (const value of trait.values.slice(0, 5)) {
                console.log(`  - ${value.value}: ${value.count} items`);
            }
            if (trait.values.length > 5) {
                console.log(`  ... and ${trait.values.length - 5} more`);
            }
        }
        console.log();
    }
}

/**
 * Get NFT transaction history for a token
 */
async function getNftTransactions(
    chain: string,
    collectionContract: string,
    tokenId: string
) {
    console.log(`\nFetching transaction history for token ${tokenId}...`);

    const response = await client.NftService.getNftTransactionsForContractTokenId(
        chain,
        collectionContract,
        tokenId
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- NFT Transaction History ---\n`);

    for (const tx of response.data.items) {
        console.log(`TX: ${tx.tx_hash}`);
        console.log(`  From: ${tx.from_address}`);
        console.log(`  To: ${tx.to_address}`);
        console.log(`  Block: ${tx.block_height}`);
        console.log(`  Time: ${tx.block_signed_at}`);
        console.log();
    }
}

/**
 * Get NFT market data - floor price history
 */
async function getNftFloorPrice(chain: string, collectionContract: string) {
    console.log(`\nFetching floor price history...`);

    const response = await client.NftService.getNftMarketFloorPrice(
        chain,
        collectionContract,
        {
            days: 30,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Floor Price History ---\n`);

    for (const item of response.data.items.slice(0, 10)) {
        console.log(`${item.date}: ${item.floor_price_quote} ETH (~$${item.floor_price_usd_quote})`);
    }
}

/**
 * Get NFT market sales volume
 */
async function getNftMarketVolume(chain: string, collectionContract: string) {
    console.log(`\nFetching market volume...`);

    const response = await client.NftService.getNftMarketVolume(
        chain,
        collectionContract,
        {
            days: 30,
        }
    );

    if (response.error) {
        console.error(`Error: ${response.error_message}`);
        return;
    }

    console.log(`\n--- Market Volume History ---\n`);

    for (const item of response.data.items.slice(0, 10)) {
        console.log(`${item.date}: ${item.volume_quote} ETH (~$${item.volume_usd_quote})`);
    }
}

// Main execution
async function main() {
    const chain = "eth-mainnet";
    const wallet = "demo.eth";

    // Example: Bored Ape Yacht Club
    const baycContract = "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D";

    await getNftsForAddress(chain, wallet);

    // Uncomment to test other functions:
    // await getNftMetadata(chain, baycContract, "1234");
    // await checkNftOwnership(chain, wallet, baycContract);
    // await getCollectionTraits(chain, baycContract);
    // await getNftFloorPrice(chain, baycContract);
}

main().catch(console.error);

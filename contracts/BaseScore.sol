// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BaseScore
 * @dev ERC-721 NFT for minting on-chain reputation scores on Base.
 *      Mint price: 0.0005 ETH
 *      All revenue goes to the treasury address.
 */
contract BaseScore is ERC721, ERC721URIStorage, Ownable {
    uint256 public mintPrice = 0.0005 ether;
    uint256 private _nextTokenId;
    address public treasury;

    // wallet => latest score
    mapping(address => uint256) public scores;
    // wallet => mint timestamp
    mapping(address => uint256) public lastMintTime;

    event ScoreMinted(address indexed user, uint256 tokenId, uint256 score, uint256 timestamp);

    constructor() ERC721("Base Score", "BSCORE") Ownable(msg.sender) {
        treasury = 0xB68caDE785359874280859d1650d9Ad92315B916;
    }

    /**
     * @dev Mint your Base Score as an NFT.
     * @param score The calculated score (0-100)
     * @param uri The metadata URI (IPFS or API endpoint)
     */
    function mintScore(uint256 score, string memory uri) external payable {
        require(msg.value >= mintPrice, "Insufficient ETH");
        require(score <= 100, "Score must be 0-100");

        uint256 tokenId = _nextTokenId++;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, uri);

        scores[msg.sender] = score;
        lastMintTime[msg.sender] = block.timestamp;

        // Send all revenue to treasury
        (bool success, ) = treasury.call{value: msg.value}("");
        require(success, "Transfer failed");

        emit ScoreMinted(msg.sender, tokenId, score, block.timestamp);
    }

    /**
     * @dev Owner can update mint price if needed.
     */
    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
    }

    /**
     * @dev Owner can update treasury address.
     */
    function setTreasury(address newTreasury) external onlyOwner {
        require(newTreasury != address(0), "Invalid address");
        treasury = newTreasury;
    }

    /**
     * @dev Get total minted count.
     */
    function totalMinted() external view returns (uint256) {
        return _nextTokenId;
    }

    // Required overrides
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

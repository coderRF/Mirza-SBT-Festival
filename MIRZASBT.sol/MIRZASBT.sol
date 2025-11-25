// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract MIRZASBT is ERC721, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIdCounter;
    
    // Soulbound token - non-transferable
    bool private _soulbound = true;
    
    // Base URI for metadata
    string private _baseTokenURI;
    
    // Mapping from token ID to metadata
    mapping(uint256 => string) private _tokenURIs;
    
    // Events
    event SoulboundTokenMinted(address indexed to, uint256 indexed tokenId);
    
    constructor() ERC721("MIRZA Soulbound Token", "MIRZA-SBT") {
        _baseTokenURI = "https://mirza-ecosystem.com/api/token/";
    }
    
    function mint(address to) external onlyOwner returns (uint256) {
        require(balanceOf(to) == 0, "Already has SBT");
        
        _tokenIdCounter.increment();
        uint256 newTokenId = _tokenIdCounter.current();
        
        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, string(abi.encodePacked(_baseTokenURI, Strings.toString(newTokenId))));
        
        emit SoulboundTokenMinted(to, newTokenId);
        return newTokenId;
    }
    
    function _setTokenURI(uint256 tokenId, string memory _tokenURI) internal virtual {
        require(_exists(tokenId), "ERC721Metadata: URI set of nonexistent token");
        _tokenURIs[tokenId] = _tokenURI;
    }
    
    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        require(_exists(tokenId), "ERC721Metadata: URI query for nonexistent token");
        return _tokenURIs[tokenId];
    }
    
    // Override transfer functions to make token soulbound
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal virtual override {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
        
        if (_soulbound && from != address(0) && to != address(0)) {
            revert("Soulbound token: transfer not allowed");
        }
    }
    
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }
    
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter.current();
    }
}
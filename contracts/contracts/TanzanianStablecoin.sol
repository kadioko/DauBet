// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Tanzanian Stablecoin (TZS)
 * @dev ERC20 token pegged to Tanzanian Shilling or USD, for use in Base network betting.
 */
contract TanzanianStablecoin is ERC20, Ownable {
    error MaxSupplyExceeded();
    error InsufficientAllowance();

    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10**18; // 1 billion TZS

    constructor(
        string memory name,
        string memory symbol,
        address initialOwner
    ) ERC20(name, symbol) Ownable(initialOwner) {}

    /**
     * @dev Mints new tokens, only owner can call.
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (totalSupply() + amount > MAX_SUPPLY) {
            revert MaxSupplyExceeded();
        }
        _mint(to, amount);
    }

    /**
     * @dev Burns tokens from caller's balance.
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    /**
     * @dev Burns tokens from a specific account, if approved.
     */
    function burnFrom(address account, uint256 amount) external {
        // Use allowance burn with custom error
        uint256 currentAllowance = allowance(account, msg.sender);
        if (currentAllowance < amount) revert InsufficientAllowance();
        unchecked {
            _approve(account, msg.sender, currentAllowance - amount);
        }
        _burn(account, amount);
    }
}

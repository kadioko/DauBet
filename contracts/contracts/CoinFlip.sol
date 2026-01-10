// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Coin Flip Casino Game
 * @dev Bet on heads (0) or tails (1), payout 1.95x.
 * Note: Pseudo-random for local testing.
 */
contract CoinFlip is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error InvalidSide();
    error BetTooLow();
    error InsufficientBalance();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    enum Side { Heads, Tails }

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet;
    uint256 public maxBet;
    uint256 public constant PAYOUT_MULTIPLIER = 195; // 1.95x

    event BetPlaced(address indexed player, Side side, uint256 amount);
    event GameResult(address indexed player, Side side, bool result, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;
    }

    function bet(Side side, uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (uint(side) > 1) revert InvalidSide();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        stablecoin.safeTransferFrom(msg.sender, address(this), amount);

        // Pseudo-random: even = Heads, odd = Tails
        uint256 random = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, block.number))) % 2;
        bool result = random == 0 ? true : false; // true = Heads

        bool win = (side == Side.Heads && result) || (side == Side.Tails && !result);
        uint256 payout = 0;
        if (win) {
            payout = amount * PAYOUT_MULTIPLIER / 100;
            if (stablecoin.balanceOf(address(this)) < payout) revert InsufficientBalance();
            stablecoin.safeTransfer(msg.sender, payout);
        }

        emit BetPlaced(msg.sender, side, amount);
        emit GameResult(msg.sender, side, result, win, payout);
    }

    function setMinBet(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        minBet = amount;
    }

    function setMaxBet(uint256 amount) external onlyOwner {
        maxBet = amount;
    }

    function withdraw(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        if (amount > stablecoin.balanceOf(address(this))) revert InsufficientBalance();
        stablecoin.safeTransfer(owner(), amount);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}

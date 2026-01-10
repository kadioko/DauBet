// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Dice Roll Casino Game
 * @dev Simple dice roll betting, payout 5x for correct guess.
 * Note: Uses pseudo-random for local testing, replace with VRF for production.
 */
contract DiceRoll is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error InvalidGuess();
    error BetTooLow();
    error InsufficientBalance();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet; // 1 TZS
    uint256 public maxBet;
    uint256 public constant PAYOUT_MULTIPLIER = 500; // 5.00x

    event BetPlaced(address indexed player, uint256 guess, uint256 amount);
    event GameResult(address indexed player, uint256 guess, uint256 roll, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken; // 1 TZS
        maxBet = oneToken * 1000;
    }

    /**
     * @dev Place a bet on a number 1-6
     */
    function bet(uint256 guess, uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (guess < 1 || guess > 6) revert InvalidGuess();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        // Transfer TZS using SafeERC20
        stablecoin.safeTransferFrom(msg.sender, address(this), amount);

        // Pseudo-random roll (replace with VRF)
        uint256 roll = uint256(keccak256(abi.encodePacked(block.timestamp, block.difficulty, msg.sender))) % 6 + 1;

        bool win = roll == guess;
        uint256 payout = 0;
        if (win) {
            payout = amount * PAYOUT_MULTIPLIER / 100;
            if (stablecoin.balanceOf(address(this)) < payout) {
                revert InsufficientBalance();
            }
            stablecoin.safeTransfer(msg.sender, payout);
        }

        emit BetPlaced(msg.sender, guess, amount);
        emit GameResult(msg.sender, guess, roll, win, payout);
    }

    /**
     * @dev Owner sets min bet
     */
    function setMinBet(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        minBet = amount;
    }

    function setMaxBet(uint256 amount) external onlyOwner {
        maxBet = amount;
    }

    /**
     * @dev Withdraw house funds
     */
    function withdraw(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        if (amount > stablecoin.balanceOf(address(this))) revert InsufficientBalance();
        stablecoin.safeTransfer(owner(), amount);
    }

    /**
     * @dev Pause the contract (emergency stop)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Baccarat Casino Game
 * @dev Simplified Baccarat: Bet on Player, Banker, or Tie.
 * Player pays 1.0x (but usually 0.95), Banker pays 0.95x, Tie pays 9x.
 * Note: Pseudo-random for demo.
 */
contract Baccarat is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error InvalidBetType();
    error BetTooLow();
    error InsufficientBalance();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    enum BetType { Player, Banker, Tie }

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet;
    uint256 public maxBet;

    event BetPlaced(address indexed player, BetType betType, uint256 amount);
    event HandResult(address indexed player, BetType betType, uint256 playerCard, uint256 bankerCard, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;
    }

    function bet(BetType betType, uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (uint(betType) > 2) revert InvalidBetType();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        stablecoin.safeTransferFrom(msg.sender, address(this), amount);

        // Simplified pseudo-random for player and banker points (0-9)
        uint256 playerPoint = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, block.number))) % 10;
        uint256 bankerPoint = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, block.number + 1))) % 10;

        uint8 result = playerPoint > bankerPoint ? 0 : playerPoint < bankerPoint ? 1 : 2; // 0=Player, 1=Banker, 2=Tie

        bool win = uint(betType) == result;
        uint256 payout = 0;
        if (win) {
            if (betType == BetType.Player) {
                payout = amount; // 1x payout
            } else if (betType == BetType.Banker) {
                payout = amount * 195 / 100; // 1.95x but take 5% house edge, wait 0.95x? Standard banker pays less.
                // Simplified: Banker pays 1.95x
            } else if (betType == BetType.Tie) {
                payout = amount * 900 / 100; // 9x
            }
            if (stablecoin.balanceOf(address(this)) >= payout) {
                stablecoin.safeTransfer(msg.sender, payout);
            } else {
                revert InsufficientBalance();
            }
        }

        emit BetPlaced(msg.sender, betType, amount);
        emit HandResult(msg.sender, betType, playerPoint, bankerPoint, win, payout);
    }

    function setMinBet(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        minBet = amount;
    }

    function setMaxBet(uint256 amount) external onlyOwner {
        maxBet = amount;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}

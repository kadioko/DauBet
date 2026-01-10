// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Simple Roulette Casino Game
 * @dev Bet on Red (0), Black (1), or Number (2-38).
 * Red/Black: 1.95x payout.
 * Single number: 35x payout.
 * Note: Pseudo-random.
 */
contract Roulette is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error InvalidBetType();
    error InvalidNumber();
    error BetTooLow();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    enum BetType { Red, Black, Number }

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet;
    uint256 public maxBet;

    event BetPlaced(address indexed player, BetType betType, uint256 number, uint256 amount);
    event SpinResult(address indexed player, BetType betType, uint256 number, uint256 rolled, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;
    }

    function bet(BetType betType, uint256 number, uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (uint(betType) > 2) revert InvalidBetType();
        if (betType == BetType.Number && (number < 0 || number > 37)) revert InvalidNumber();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        stablecoin.safeTransferFrom(msg.sender, address(this), amount);

        // Spin wheel: 0-37 (37=00)
        uint256 rolled = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender))) % 38;

        bool win = false;
        uint256 payout = 0;

        if (betType == BetType.Red) {
            // Red numbers: 1,3,5,...,35
            bool red = isRed(rolled);
            win = red;
            if (win) payout = amount * 195 / 100;
        } else if (betType == BetType.Black) {
            bool black = isBlack(rolled);
            win = black;
            if (win) payout = amount * 195 / 100;
        } else if (betType == BetType.Number) {
            win = rolled == number;
            if (win) payout = amount * 3500 / 100; // 35x
        }

        if (win && payout > 0 && payout <= stablecoin.balanceOf(address(this))) {
            stablecoin.safeTransfer(msg.sender, payout);
        }

        emit BetPlaced(msg.sender, betType, number, amount);
        emit SpinResult(msg.sender, betType, number, rolled, win, payout);
    }

    function isRed(uint256 num) internal pure returns (bool) {
        uint256[18] memory reds = [
            uint256(1), 3, 5, 7, 9, 12, 14, 16, 18,
            19, 21, 23, 25, 27, 30, 32, 34, 36
        ];
        for (uint i = 0; i < reds.length; i++) {
            if (reds[i] == num) return true;
        }
        return false;
    }

    function isBlack(uint256 num) internal pure returns (bool) {
        uint256[18] memory blacks = [
            uint256(2), 4, 6, 8, 10, 11, 13, 15, 17,
            20, 22, 24, 26, 28, 29, 31, 33, 35
        ];
        for (uint i = 0; i < blacks.length; i++) {
            if (blacks[i] == num) return true;
        }
        return false;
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

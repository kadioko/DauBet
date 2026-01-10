// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Simple Slots Casino Game
 * @dev 3-reel slot machine.
 * Symbols: 1=Bar, 2=Cherry, 3=Orange, 4=Lemon, 5=Plum.
 * Payout: All same symbol (e.g., 3 Cherries = 50x, 3 Bars = 100x).
 * Note: Pseudo-random.
 */
contract Slots is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error BetTooLow();
    error InsufficientBalance();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    enum Symbol { Bar, Cherry, Orange, Lemon, Plum }

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet;
    uint256 public maxBet;

    mapping(Symbol => uint256) public payoutMultipliers; // Multipliers *100 (1.00x = 100)

    event SpinResult(address indexed player, Symbol[3] reels, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();

        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;

        // Set payouts
        payoutMultipliers[Symbol.Bar] = 10000; // 100x
        payoutMultipliers[Symbol.Cherry] = 5000; // 50x
        payoutMultipliers[Symbol.Orange] = 1000; // 10x
        payoutMultipliers[Symbol.Lemon] = 500; // 5x
        payoutMultipliers[Symbol.Plum] = 200; // 2x
    }

    function spin(uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        stablecoin.safeTransferFrom(msg.sender, address(this), amount);

        // Spin reels pseudo-random
        Symbol[3] memory reels;
        for (uint i = 0; i < 3; i++) {
            uint256 seed = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, i)));
            reels[i] = Symbol(seed % 5);
        }

        bool win = reels[0] == reels[1] && reels[1] == reels[2];
        uint256 payout = 0;
        if (win) {
            uint256 multiplier = payoutMultipliers[reels[0]];
            payout = amount * multiplier / 100;
            if (stablecoin.balanceOf(address(this)) >= payout) {
                stablecoin.safeTransfer(msg.sender, payout);
            } else {
                revert InsufficientBalance();
            }
        }

        emit SpinResult(msg.sender, reels, win, payout);
    }

    function setMinBet(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        minBet = amount;
    }

    function setMaxBet(uint256 amount) external onlyOwner {
        maxBet = amount;
    }

    function setPayout(Symbol symbol, uint256 multiplier) external onlyOwner {
        payoutMultipliers[symbol] = multiplier;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}

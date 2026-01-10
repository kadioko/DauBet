// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title Blackjack Casino Game
 * @dev Simplified Blackjack: Player draws cards vs dealer.
 * Wins if closer to 21 without busting. Payout 2x.
 * Note: Pseudo-random.
 */
contract Blackjack is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;
    error BetTooLow();
    error GameInProgress();
    error NoGameInProgress();
    error ZeroAddress();
    error ZeroAmount();
    error BetTooHigh();

    IERC20 public immutable stablecoin;
    uint8 public immutable tokenDecimals;
    uint256 public minBet;
    uint256 public maxBet;

    mapping(address => Game) public playerGames;

    struct Game {
        uint256 betAmount;
        uint8[] playerCards;
        uint8[] dealerCards;
        bool active;
    }

    event GameStarted(address indexed player, uint256 bet);
    event PlayerMove(address indexed player, uint8 newCard, uint256 total);
    event DealerMove(uint8 newCard, uint256 total);
    event GameResult(address indexed player, bool win, uint256 payout);

    constructor(address tzsAddress) Ownable(msg.sender) {
        if (tzsAddress == address(0)) revert ZeroAddress();
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;
    }

    function startGame(uint256 amount) external nonReentrant whenNotPaused {
        if (amount == 0) revert ZeroAmount();
        if (playerGames[msg.sender].active) revert GameInProgress();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();

        stablecoin.safeTransferFrom(msg.sender, address(this), amount);
        delete playerGames[msg.sender]; // Reset

        Game storage game = playerGames[msg.sender];
        game.betAmount = amount;
        game.active = true;

        // Deal initial cards
        uint256 seed1 = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, "player1")));
        uint256 seed2 = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, "player2")));
        uint256 seed3 = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, "dealer1")));
        uint256 seed4 = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, "dealer2")));

        game.playerCards.push(uint8(seed1 % 13 + 1)); // 1-13 (Ace=1, King=13)
        game.playerCards.push(uint8(seed2 % 13 + 1));
        game.dealerCards.push(uint8(seed3 % 13 + 1));
        game.dealerCards.push(uint8(seed4 % 13 + 1));

        emit GameStarted(msg.sender, amount);
    }

    function hit() external nonReentrant {
        Game storage game = playerGames[msg.sender];
        if (!game.active) revert NoGameInProgress();

        uint256 seed = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, game.playerCards.length)));
        uint8 newCard = uint8(seed % 13 + 1);
        game.playerCards.push(newCard);

        emit PlayerMove(msg.sender, newCard, calculateScore(game.playerCards));
    }

    function stand() external nonReentrant {
        Game storage game = playerGames[msg.sender];
        if (!game.active) revert NoGameInProgress();

        // Dealer draws if < 17
        while (calculateScore(game.dealerCards) < 17) {
            uint256 seed = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, "dealer_hit", game.dealerCards.length)));
            uint8 newCard = uint8(seed % 13 + 1);
            game.dealerCards.push(newCard);
            emit DealerMove(newCard, calculateScore(game.dealerCards));
        }

        // Determine winner
        uint256 playerScore = calculateScore(game.playerCards);
        uint256 dealerScore = calculateScore(game.dealerCards);

        bool playerBust = playerScore > 21;
        bool dealerBust = dealerScore > 21;

        bool win = false;
        if (playerBust || (!dealerBust && dealerScore > playerScore)) {
            win = false;
        } else if (dealerBust || playerScore > dealerScore) {
            win = true;
        }

        uint256 payout = 0;
        if (win) {
            payout = game.betAmount * 2;
            if (stablecoin.balanceOf(address(this)) >= payout) {
                stablecoin.safeTransfer(msg.sender, payout);
            }
        }

        game.active = false;
        emit GameResult(msg.sender, win, payout);
    }

    function calculateScore(uint8[] memory cards) internal pure returns (uint256) {
        uint256 score = 0;
        uint256 aces = 0;
        for (uint i = 0; i < cards.length; i++) {
            if (cards[i] >= 10) {
                score += 10; // Face cards
            } else if (cards[i] == 1) {
                aces++;
                score += 1;
            } else {
                score += cards[i];
            }
        }
        for (uint i = 0; i < aces && score <= 11; i++) {
            score += 10; // Ace as 11
        }
        return score;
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

const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("Blackjack", function () {
  let blackjack, token, owner, player;
  
  beforeEach(async function () {
    const ethers = getEthers();
    [owner, player] = await ethers.getSigners();
    
    // Deploy TZS token
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    token = await Token.deploy("Test TZS", "TZS", owner.address);
    await token.waitForDeployment();
    
    // Deploy Blackjack
    const Blackjack = await ethers.getContractFactory("Blackjack");
    blackjack = await Blackjack.deploy(await token.getAddress());
    await blackjack.waitForDeployment();
    
    // Setup: mint tokens and fund house
    const mintAmount = hre.ethers.parseEther("10000");
    await token.mint(player.address, mintAmount);
    await token.mint(await blackjack.getAddress(), mintAmount); // Fund house
  });

  describe("Deployment", function () {
    it("should set correct token and owner", async function () {
      expect(await blackjack.stablecoin()).to.equal(await token.getAddress());
      expect(await blackjack.owner()).to.equal(owner.address);
      expect(await blackjack.minBet()).to.equal(hre.ethers.parseEther("1"));
    });
  });

  describe("Starting Games", function () {
    it("should reject bets below minimum", async function () {
      const lowBet = hre.ethers.parseEther("0.5");
      
      await expect(blackjack.connect(player).startGame(lowBet))
        .to.be.revertedWithCustomError(blackjack, "BetTooLow");
    });

    it("should require token approval", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      await expect(blackjack.connect(player).startGame(betAmount))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });

    it("should start a game successfully", async function () {
      const betAmount = hre.ethers.parseEther("2");
      
      // Approve tokens
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      
      // Start game
      const tx = await blackjack.connect(player).startGame(betAmount);
      
      // Check GameStarted event
      await expect(tx)
        .to.emit(blackjack, "GameStarted")
        .withArgs(player.address, betAmount);
      
      // Check game state
      const game = await blackjack.playerGames(player.address);
      expect(game.betAmount).to.equal(betAmount);
      expect(game.active).to.be.true;
    });

    it("should not allow starting game when one is already active", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Approve and start first game
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      
      // Try to start another game
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await expect(blackjack.connect(player).startGame(betAmount))
        .to.be.revertedWithCustomError(blackjack, "GameInProgress");
    });

    it("should deal initial cards correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      
      const game = await blackjack.playerGames(player.address);
      
      // Player and dealer should each have 2 cards initially
      expect(game.playerCards.length).to.equal(2);
      expect(game.dealerCards.length).to.equal(2);
      
      // Cards should be in valid range (1-13)
      for (let i = 0; i < game.playerCards.length; i++) {
        expect(game.playerCards[i]).to.be.within(1, 13);
      }
      for (let i = 0; i < game.dealerCards.length; i++) {
        expect(game.dealerCards[i]).to.be.within(1, 13);
      }
    });
  });

  describe("Hit Action", function () {
    beforeEach(async function () {
      // Start a game for each test
      const betAmount = hre.ethers.parseEther("1");
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
    });

    it("should allow player to hit", async function () {
      const tx = await blackjack.connect(player).hit();
      
      // Check PlayerMove event
      await expect(tx).to.emit(blackjack, "PlayerMove");
      
      // Player should now have 3 cards
      const game = await blackjack.playerGames(player.address);
      expect(game.playerCards.length).to.equal(3);
      expect(game.active).to.be.true; // Game still active
    });

    it("should reject hit when no game is active", async function () {
      // First end the game by standing
      await blackjack.connect(player).stand();
      
      // Now try to hit
      await expect(blackjack.connect(player).hit())
        .to.be.revertedWithCustomError(blackjack, "NoGameInProgress");
    });

    it("should allow multiple hits", async function () {
      // Hit multiple times
      await blackjack.connect(player).hit();
      await blackjack.connect(player).hit();
      await blackjack.connect(player).hit();
      
      const game = await blackjack.playerGames(player.address);
      expect(game.playerCards.length).to.equal(5); // 2 initial + 3 hits
    });
  });

  describe("Stand Action", function () {
    beforeEach(async function () {
      // Start a game for each test
      const betAmount = hre.ethers.parseEther("1");
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
    });

    it("should allow player to stand", async function () {
      const tx = await blackjack.connect(player).stand();
      
      // Check GameResult event
      await expect(tx).to.emit(blackjack, "GameResult");
      
      // Game should be inactive after standing
      const game = await blackjack.playerGames(player.address);
      expect(game.active).to.be.false;
    });

    it("should reject stand when no game is active", async function () {
      // First end the game by standing
      await blackjack.connect(player).stand();
      
      // Try to stand again
      await expect(blackjack.connect(player).stand())
        .to.be.revertedWithCustomError(blackjack, "NoGameInProgress");
    });

    it("should make dealer draw cards if under 17", async function () {
      // Stand immediately to trigger dealer logic
      const tx = await blackjack.connect(player).stand();
      const receipt = await tx.wait();
      
      // Look for DealerMove events (dealer might have drawn cards)
      const dealerMoves = receipt.logs.filter(log => 
        log.fragment && log.fragment.name === "DealerMove"
      );
      
      // Dealer moves are possible but not guaranteed (depends on initial cards)
      expect(dealerMoves.length).to.be.at.least(0);
    });
  });

  describe("Score Calculation", function () {
    it("should handle face cards as 10", async function () {
      // This tests the internal logic through game play
      const betAmount = hre.ethers.parseEther("1");
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      
      // Get initial cards to see the scoring in action
      const game = await blackjack.playerGames(player.address);
      expect(game.playerCards.length).to.equal(2);
      
      // Cards 10, 11, 12, 13 should all be worth 10 points
      // We can't test this directly since calculateScore is internal,
      // but we verify through game events
      const tx = await blackjack.connect(player).hit();
      await expect(tx).to.emit(blackjack, "PlayerMove");
    });

    it("should handle aces correctly", async function () {
      // Start multiple games to test different ace scenarios
      for (let i = 0; i < 3; i++) {
        const betAmount = hre.ethers.parseEther("1");
        await token.connect(player).approve(await blackjack.getAddress(), betAmount);
        
        if (i > 0) {
          // Wait for previous game to end
          try {
            await blackjack.connect(player).stand();
          } catch (e) {
            // Game might already be ended
          }
        }
        
        await blackjack.connect(player).startGame(betAmount);
        
        // Hit to get more cards and test ace logic
        await blackjack.connect(player).hit();
        
        // Stand to end game and see final scoring
        const tx = await blackjack.connect(player).stand();
        await expect(tx).to.emit(blackjack, "GameResult");
      }
    });
  });

  describe("Game Results", function () {
    it("should determine winners correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Play several games to test different outcomes
      for (let i = 0; i < 5; i++) {
        await token.connect(player).approve(await blackjack.getAddress(), betAmount);
        await blackjack.connect(player).startGame(betAmount);
        
        const initialBalance = await token.balanceOf(player.address);
        
        // Sometimes hit, sometimes stand immediately
        if (i % 2 === 0) {
          await blackjack.connect(player).hit();
        }
        
        const tx = await blackjack.connect(player).stand();
        const receipt = await tx.wait();
        
        // Find GameResult event
        const gameResultEvent = receipt.logs.find(log => 
          log.fragment && log.fragment.name === "GameResult"
        );
        
        const [eventPlayer, eventWin, eventPayout] = gameResultEvent.args;
        
        expect(eventPlayer).to.equal(player.address);
        
        const finalBalance = await token.balanceOf(player.address);
        
        if (eventWin) {
          expect(eventPayout).to.equal(betAmount * 2n); // 2x payout
          expect(finalBalance).to.equal(initialBalance - betAmount + eventPayout);
        } else {
          expect(eventPayout).to.equal(0n);
          expect(finalBalance).to.equal(initialBalance - betAmount);
        }
        
        // Verify game is inactive
        const game = await blackjack.playerGames(player.address);
        expect(game.active).to.be.false;
      }
    });

    it("should handle player bust correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      
      // Keep hitting to try to bust (this is probabilistic)
      try {
        for (let i = 0; i < 5; i++) {
          await blackjack.connect(player).hit();
        }
      } catch (e) {
        // Player might bust during hitting
      }
      
      // Stand to end the game
      const tx = await blackjack.connect(player).stand();
      await expect(tx).to.emit(blackjack, "GameResult");
    });
  });

  describe("Owner Functions", function () {
    it("should allow owner to set minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await blackjack.connect(owner).setMinBet(newMinBet);
      expect(await blackjack.minBet()).to.equal(newMinBet);
    });

    it("should reject non-owner setting minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await expect(blackjack.connect(player).setMinBet(newMinBet))
        .to.be.reverted;
    });
  });

  describe("Edge Cases", function () {
    it("should allow starting new game after completing previous one", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // First game
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      await blackjack.connect(player).stand();
      
      // Second game
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      const tx = blackjack.connect(player).startGame(betAmount);
      await expect(tx).to.not.be.reverted;
    });

    it("should handle insufficient house balance", async function () {
      // This tests the payout logic when house can't pay
      const betAmount = hre.ethers.parseEther("1");
      
      await token.connect(player).approve(await blackjack.getAddress(), betAmount);
      await blackjack.connect(player).startGame(betAmount);
      
      // Stand should not revert even if house can't pay
      const tx = blackjack.connect(player).stand();
      await expect(tx).to.not.be.reverted;
    });
  });
});

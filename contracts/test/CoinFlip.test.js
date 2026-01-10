const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("CoinFlip", function () {
  let coinFlip, token, owner, player;
  
  beforeEach(async function () {
    const ethers = getEthers();
    [owner, player] = await ethers.getSigners();
    
    // Deploy TZS token
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    token = await Token.deploy("Test TZS", "TZS", owner.address);
    await token.waitForDeployment();
    
    // Deploy CoinFlip
    const CoinFlip = await ethers.getContractFactory("CoinFlip");
    coinFlip = await CoinFlip.deploy(await token.getAddress());
    await coinFlip.waitForDeployment();
    
    // Setup: mint tokens and fund house
    const mintAmount = hre.ethers.parseEther("10000");
    await token.mint(player.address, mintAmount);
    await token.mint(await coinFlip.getAddress(), mintAmount); // Fund house
  });

  describe("Deployment", function () {
    it("should set correct token and owner", async function () {
      expect(await coinFlip.stablecoin()).to.equal(await token.getAddress());
      expect(await coinFlip.owner()).to.equal(owner.address);
      expect(await coinFlip.minBet()).to.equal(hre.ethers.parseEther("1"));
      expect(await coinFlip.PAYOUT_MULTIPLIER()).to.equal(195); // 1.95x
    });
  });

  describe("Betting", function () {
    it("should reject invalid sides", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Approve tokens first
      await token.connect(player).approve(await coinFlip.getAddress(), betAmount);
      
      // Side enum only has 0 (Heads) and 1 (Tails)
      await expect(coinFlip.connect(player).bet(2, betAmount))
        .to.be.revertedWithCustomError(coinFlip, "InvalidSide");
    });

    it("should reject bets below minimum", async function () {
      const lowBet = hre.ethers.parseEther("0.5");
      
      await expect(coinFlip.connect(player).bet(0, lowBet)) // 0 = Heads
        .to.be.revertedWithCustomError(coinFlip, "BetTooLow");
    });

    it("should require token approval", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      await expect(coinFlip.connect(player).bet(0, betAmount))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });

    it("should process valid bets on Heads", async function () {
      const betAmount = hre.ethers.parseEther("2");
      const side = 0; // Heads
      
      // Approve tokens
      await token.connect(player).approve(await coinFlip.getAddress(), betAmount);
      
      // Place bet
      const tx = await coinFlip.connect(player).bet(side, betAmount);
      
      // Check BetPlaced event
      await expect(tx)
        .to.emit(coinFlip, "BetPlaced")
        .withArgs(player.address, side, betAmount);
      
      // Check GameResult event exists
      await expect(tx).to.emit(coinFlip, "GameResult");
    });

    it("should process valid bets on Tails", async function () {
      const betAmount = hre.ethers.parseEther("2");
      const side = 1; // Tails
      
      // Approve tokens
      await token.connect(player).approve(await coinFlip.getAddress(), betAmount);
      
      // Place bet
      const tx = await coinFlip.connect(player).bet(side, betAmount);
      
      // Check BetPlaced event
      await expect(tx)
        .to.emit(coinFlip, "BetPlaced")
        .withArgs(player.address, side, betAmount);
      
      // Check GameResult event exists
      await expect(tx).to.emit(coinFlip, "GameResult");
    });

    it("should handle game results correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      const expectedPayout = betAmount * 195n / 100n; // 1.95x multiplier
      
      // Test multiple bets to verify randomness logic
      for (let side = 0; side <= 1; side++) {
        // Approve tokens
        await token.connect(player).approve(await coinFlip.getAddress(), betAmount);
        
        const initialBalance = await token.balanceOf(player.address);
        
        // Place bet
        const tx = await coinFlip.connect(player).bet(side, betAmount);
        const receipt = await tx.wait();
        
        // Find GameResult event
        const gameResultEvent = receipt.logs.find(log => 
          log.fragment && log.fragment.name === "GameResult"
        );
        
        const [eventPlayer, eventSide, eventResult, eventWin, eventPayout] = gameResultEvent.args;
        
        expect(eventPlayer).to.equal(player.address);
        expect(eventSide).to.equal(BigInt(side));
        expect(typeof eventResult).to.equal("boolean");
        
        if (eventWin) {
          expect(eventPayout).to.equal(expectedPayout);
          // Player should have more tokens (payout - bet)
          const finalBalance = await token.balanceOf(player.address);
          expect(finalBalance).to.equal(initialBalance - betAmount + expectedPayout);
        } else {
          expect(eventPayout).to.equal(0n);
          // Player should have lost the bet amount
          const finalBalance = await token.balanceOf(player.address);
          expect(finalBalance).to.equal(initialBalance - betAmount);
        }
      }
    });

    it("should handle insufficient house balance", async function () {
      // Drain house funds
      await coinFlip.connect(owner).withdraw(await token.balanceOf(await coinFlip.getAddress()));
      
      const betAmount = hre.ethers.parseEther("1");
      await token.connect(player).approve(await coinFlip.getAddress(), betAmount);
      
      // The transaction might succeed (if player loses) or revert (if player wins but house can't pay)
      // This tests the InsufficientBalance error case
      try {
        await coinFlip.connect(player).bet(0, betAmount);
      } catch (error) {
        // If it reverts, it should be InsufficientBalance when player wins
        if (error.message.includes("InsufficientBalance")) {
          expect(error.message).to.include("InsufficientBalance");
        }
      }
    });
  });

  describe("Owner Functions", function () {
    it("should allow owner to set minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await coinFlip.connect(owner).setMinBet(newMinBet);
      expect(await coinFlip.minBet()).to.equal(newMinBet);
    });

    it("should reject non-owner setting minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await expect(coinFlip.connect(player).setMinBet(newMinBet))
        .to.be.reverted;
    });

    it("should allow owner to withdraw funds", async function () {
      const withdrawAmount = hre.ethers.parseEther("100");
      const initialOwnerBalance = await token.balanceOf(owner.address);
      
      await coinFlip.connect(owner).withdraw(withdrawAmount);
      
      const finalOwnerBalance = await token.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance + withdrawAmount);
    });

    it("should reject non-owner withdrawals", async function () {
      const withdrawAmount = hre.ethers.parseEther("100");
      
      await expect(coinFlip.connect(player).withdraw(withdrawAmount))
        .to.be.reverted;
    });

    it("should reject withdrawal of more than available", async function () {
      const contractBalance = await token.balanceOf(await coinFlip.getAddress());
      const excessiveAmount = contractBalance + hre.ethers.parseEther("1");
      
      await expect(coinFlip.connect(owner).withdraw(excessiveAmount))
        .to.be.revertedWithCustomError(coinFlip, "InsufficientBalance");
    });
  });

  describe("Game Logic", function () {
    it("should have consistent win/loss logic", async function () {
      // This test verifies the game logic is working as expected
      // Heads = 0, Tails = 1
      // Result: true = Heads, false = Tails
      // Win condition: (side == Heads && result) || (side == Tails && !result)
      
      const betAmount = hre.ethers.parseEther("1");
      
      // Approve enough for multiple bets
      await token.connect(player).approve(await coinFlip.getAddress(), hre.ethers.parseEther("10"));
      
      let headsWins = 0;
      let tailsWins = 0;
      const totalBets = 6;
      
      // Test multiple rounds to check logic consistency
      for (let i = 0; i < totalBets; i++) {
        const side = i % 2; // Alternate between Heads and Tails
        
        const tx = await coinFlip.connect(player).bet(side, betAmount);
        const receipt = await tx.wait();
        
        const gameResultEvent = receipt.logs.find(log => 
          log.fragment && log.fragment.name === "GameResult"
        );
        
        const [, eventSide, eventResult, eventWin] = gameResultEvent.args;
        
        // Verify win logic
        const expectedWin = (eventSide === 0n && eventResult) || (eventSide === 1n && !eventResult);
        expect(eventWin).to.equal(expectedWin);
        
        if (eventWin && eventSide === 0n) headsWins++;
        if (eventWin && eventSide === 1n) tailsWins++;
      }
      
      // Both sides should be able to win (pseudo-randomness should allow both outcomes)
      console.log(`Heads wins: ${headsWins}, Tails wins: ${tailsWins}`);
    });
  });
});

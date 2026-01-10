const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("Roulette", function () {
  let roulette, token, owner, player;
  
  beforeEach(async function () {
    const ethers = getEthers();
    [owner, player] = await ethers.getSigners();
    
    // Deploy TZS token
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    token = await Token.deploy("Test TZS", "TZS", owner.address);
    await token.waitForDeployment();
    
    // Deploy Roulette
    const Roulette = await ethers.getContractFactory("Roulette");
    roulette = await Roulette.deploy(await token.getAddress());
    await roulette.waitForDeployment();
    
    // Setup: mint tokens and fund house
    const mintAmount = hre.ethers.parseEther("100000"); // More for high payouts
    await token.mint(player.address, mintAmount);
    await token.mint(await roulette.getAddress(), mintAmount); // Fund house
  });

  describe("Deployment", function () {
    it("should set correct token and owner", async function () {
      expect(await roulette.stablecoin()).to.equal(await token.getAddress());
      expect(await roulette.owner()).to.equal(owner.address);
      expect(await roulette.minBet()).to.equal(hre.ethers.parseEther("1"));
    });
  });

  describe("Betting Validation", function () {
    it("should reject invalid bet types", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Approve tokens first
      await token.connect(player).approve(await roulette.getAddress(), betAmount);
      
      // BetType enum only has 0 (Red), 1 (Black), 2 (Number)
      await expect(roulette.connect(player).bet(3, 0, betAmount))
        .to.be.revertedWithCustomError(roulette, "InvalidBetType");
    });

    it("should reject invalid numbers for number bets", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Number must be 0-37
      await expect(roulette.connect(player).bet(2, 38, betAmount)) // 2 = Number bet
        .to.be.revertedWithCustomError(roulette, "InvalidNumber");
    });

    it("should reject bets below minimum", async function () {
      const lowBet = hre.ethers.parseEther("0.5");
      
      await expect(roulette.connect(player).bet(0, 0, lowBet)) // 0 = Red
        .to.be.revertedWithCustomError(roulette, "BetTooLow");
    });

    it("should require token approval", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Try to bet without approval
      await expect(roulette.connect(player).bet(0, 0, betAmount))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });
  });

  describe("Red Bets", function () {
    it("should process red bets correctly", async function () {
      const betAmount = hre.ethers.parseEther("2");
      const betType = 0; // Red
      
      // Approve tokens
      await token.connect(player).approve(await roulette.getAddress(), betAmount);
      
      // Place bet
      const tx = await roulette.connect(player).bet(betType, 0, betAmount);
      
      // Check BetPlaced event
      await expect(tx)
        .to.emit(roulette, "BetPlaced")
        .withArgs(player.address, betType, 0, betAmount);
      
      // Check SpinResult event exists
      await expect(tx).to.emit(roulette, "SpinResult");
      
      const receipt = await tx.wait();
      const spinResultEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === "SpinResult"
      );
      
      const [eventPlayer, eventBetType, eventNumber, eventRolled, eventWin, eventPayout] = spinResultEvent.args;
      
      expect(eventPlayer).to.equal(player.address);
      expect(eventBetType).to.equal(0n); // Red
      expect(eventRolled).to.be.within(0n, 37n);
      
      if (eventWin) {
        expect(eventPayout).to.equal(betAmount * 195n / 100n); // 1.95x
      } else {
        expect(eventPayout).to.equal(0n);
      }
    });
  });

  describe("Black Bets", function () {
    it("should process black bets correctly", async function () {
      const betAmount = hre.ethers.parseEther("2");
      const betType = 1; // Black
      
      // Approve tokens
      await token.connect(player).approve(await roulette.getAddress(), betAmount);
      
      // Place bet
      const tx = await roulette.connect(player).bet(betType, 0, betAmount);
      
      // Check events
      await expect(tx).to.emit(roulette, "BetPlaced");
      await expect(tx).to.emit(roulette, "SpinResult");
      
      const receipt = await tx.wait();
      const spinResultEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === "SpinResult"
      );
      
      const [, eventBetType, , eventRolled, eventWin, eventPayout] = spinResultEvent.args;
      
      expect(eventBetType).to.equal(1n); // Black
      expect(eventRolled).to.be.within(0n, 37n);
      
      if (eventWin) {
        expect(eventPayout).to.equal(betAmount * 195n / 100n); // 1.95x
      } else {
        expect(eventPayout).to.equal(0n);
      }
    });
  });

  describe("Number Bets", function () {
    it("should process number bets correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      const betType = 2; // Number
      const chosenNumber = 17;
      
      // Approve tokens
      await token.connect(player).approve(await roulette.getAddress(), betAmount);
      
      // Place bet
      const tx = await roulette.connect(player).bet(betType, chosenNumber, betAmount);
      
      // Check events
      await expect(tx)
        .to.emit(roulette, "BetPlaced")
        .withArgs(player.address, betType, chosenNumber, betAmount);
      
      const receipt = await tx.wait();
      const spinResultEvent = receipt.logs.find(log => 
        log.fragment && log.fragment.name === "SpinResult"
      );
      
      const [, eventBetType, eventNumber, eventRolled, eventWin, eventPayout] = spinResultEvent.args;
      
      expect(eventBetType).to.equal(2n); // Number
      expect(eventNumber).to.equal(BigInt(chosenNumber));
      expect(eventRolled).to.be.within(0n, 37n);
      
      if (eventWin) {
        expect(eventRolled).to.equal(BigInt(chosenNumber));
        expect(eventPayout).to.equal(betAmount * 3500n / 100n); // 35x
      } else {
        expect(eventPayout).to.equal(0n);
      }
    });

    it("should accept all valid numbers", async function () {
      const betAmount = hre.ethers.parseEther("1");
      const betType = 2; // Number
      
      // Test edge cases
      const validNumbers = [0, 1, 18, 19, 36, 37];
      
      for (const number of validNumbers) {
        await token.connect(player).approve(await roulette.getAddress(), betAmount);
        
        const tx = roulette.connect(player).bet(betType, number, betAmount);
        await expect(tx).to.not.be.reverted;
      }
    });
  });

  describe("Color Logic", function () {
    it("should correctly identify red numbers", async function () {
      const redNumbers = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
      const betAmount = hre.ethers.parseEther("1");
      
      // Test multiple red bets to verify color logic
      for (let i = 0; i < 5; i++) {
        await token.connect(player).approve(await roulette.getAddress(), betAmount);
        
        const tx = await roulette.connect(player).bet(0, 0, betAmount); // Red bet
        const receipt = await tx.wait();
        
        const spinResultEvent = receipt.logs.find(log => 
          log.fragment && log.fragment.name === "SpinResult"
        );
        
        const [, , , eventRolled, eventWin] = spinResultEvent.args;
        
        // If it's a red number, should win
        if (redNumbers.includes(Number(eventRolled))) {
          expect(eventWin).to.be.true;
        } else {
          expect(eventWin).to.be.false;
        }
      }
    });

    it("should correctly identify black numbers", async function () {
      const blackNumbers = [2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35];
      const betAmount = hre.ethers.parseEther("1");
      
      // Test multiple black bets to verify color logic
      for (let i = 0; i < 5; i++) {
        await token.connect(player).approve(await roulette.getAddress(), betAmount);
        
        const tx = await roulette.connect(player).bet(1, 0, betAmount); // Black bet
        const receipt = await tx.wait();
        
        const spinResultEvent = receipt.logs.find(log => 
          log.fragment && log.fragment.name === "SpinResult"
        );
        
        const [, , , eventRolled, eventWin] = spinResultEvent.args;
        
        // If it's a black number, should win
        if (blackNumbers.includes(Number(eventRolled))) {
          expect(eventWin).to.be.true;
        } else {
          expect(eventWin).to.be.false;
        }
      }
    });

    it("should handle green numbers (0, 37) correctly", async function () {
      const betAmount = hre.ethers.parseEther("1");
      
      // Green numbers (0 and 37) should make both red and black bets lose
      for (let i = 0; i < 10; i++) {
        // Test red bet
        await token.connect(player).approve(await roulette.getAddress(), betAmount);
        const redTx = await roulette.connect(player).bet(0, 0, betAmount);
        const redReceipt = await redTx.wait();
        
        const redSpinEvent = redReceipt.logs.find(log => 
          log.fragment && log.fragment.name === "SpinResult"
        );
        const [, , , redRolled, redWin] = redSpinEvent.args;
        
        if (Number(redRolled) === 0 || Number(redRolled) === 37) {
          expect(redWin).to.be.false;
        }
        
        // Test black bet
        await token.connect(player).approve(await roulette.getAddress(), betAmount);
        const blackTx = await roulette.connect(player).bet(1, 0, betAmount);
        const blackReceipt = await blackTx.wait();
        
        const blackSpinEvent = blackReceipt.logs.find(log => 
          log.fragment && log.fragment.name === "SpinResult"
        );
        const [, , , blackRolled, blackWin] = blackSpinEvent.args;
        
        if (Number(blackRolled) === 0 || Number(blackRolled) === 37) {
          expect(blackWin).to.be.false;
        }
      }
    });
  });

  describe("Owner Functions", function () {
    it("should allow owner to set minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await roulette.connect(owner).setMinBet(newMinBet);
      expect(await roulette.minBet()).to.equal(newMinBet);
    });

    it("should reject non-owner setting minimum bet", async function () {
      const newMinBet = hre.ethers.parseEther("5");
      
      await expect(roulette.connect(player).setMinBet(newMinBet))
        .to.be.reverted;
    });
  });

  describe("Payout Logic", function () {
    it("should handle insufficient house balance gracefully", async function () {
      // Place a large number bet that would require high payout
      const betAmount = hre.ethers.parseEther("1000");
      const betType = 2; // Number (35x payout)
      
      // Approve tokens
      await token.connect(player).approve(await roulette.getAddress(), betAmount);
      
      // This should not revert even if house can't pay - it just won't pay out
      const tx = roulette.connect(player).bet(betType, 17, betAmount);
      await expect(tx).to.not.be.reverted;
    });
  });
});

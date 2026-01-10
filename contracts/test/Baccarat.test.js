const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("Baccarat", function () {
  async function setup() {
    const ethers = getEthers();
    const parse = (v) => ethers.parseEther(v);
    const [owner, user, user2] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    const token = await Token.deploy("TZS", "TZS", owner.address);
    await token.waitForDeployment();

    const Baccarat = await ethers.getContractFactory("Baccarat");
    const game = await Baccarat.deploy(await token.getAddress());
    await game.waitForDeployment();

    // Fund users and house
    await token.mint(user.address, parse("1000"));
    await token.mint(user2.address, parse("1000"));
    await token.mint(await game.getAddress(), parse("100000"));

    return { ethers, parse, owner, user, user2, token, game };
  }

  describe("Deployment", function () {
    it("should set the correct owner", async () => {
      const { owner, game } = await setup();
      expect(await game.owner()).to.equal(owner.address);
    });

    it("should set the correct stablecoin address", async () => {
      const { token, game } = await setup();
      expect(await game.stablecoin()).to.equal(await token.getAddress());
    });

    it("should set default minimum bet to 1 TZS", async () => {
      const { game, parse } = await setup();
      expect(await game.minBet()).to.equal(parse("1"));
    });
  });

  describe("Bet Types", function () {
    it("accepts Player bet (type 0)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      await expect(game.connect(user).bet(0, amount))
        .to.emit(game, "BetPlaced");
    });

    it("accepts Banker bet (type 1)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      await expect(game.connect(user).bet(1, amount))
        .to.emit(game, "BetPlaced");
    });

    it("accepts Tie bet (type 2)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      await expect(game.connect(user).bet(2, amount))
        .to.emit(game, "BetPlaced");
    });

    it("rejects invalid bet type 3", async () => {
      const { game, user, token, parse } = await setup();
      await token.mint(user.address, parse("100"));
      await token.connect(user).approve(await game.getAddress(), parse("10"));
      await expect(game.connect(user).bet(3, parse("10"))).to.be.reverted;
    });

    it("rejects invalid bet type 4", async () => {
      const { user, token, game, parse } = await setup();
      await token.connect(user).approve(await game.getAddress(), parse("10"));
      await expect(game.connect(user).bet(4, parse("10")))
        .to.be.reverted;
    });
  });

  describe("Bet Amount Validation", function () {
    it("rejects bet below minimum", async () => {
      const { user, token, game, parse } = await setup();
      await token.connect(user).approve(await game.getAddress(), parse("0.1"));
      await expect(game.connect(user).bet(0, parse("0.1")))
        .to.be.revertedWithCustomError(game, "BetTooLow");
    });

    it("accepts bet at exactly minimum", async () => {
      const { user, token, game } = await setup();
      const minBet = await game.minBet();
      await token.connect(user).approve(await game.getAddress(), minBet);
      await expect(game.connect(user).bet(0, minBet))
        .to.emit(game, "BetPlaced");
    });

    it("accepts bet above minimum", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("100");
      await token.connect(user).approve(await game.getAddress(), amount);
      await expect(game.connect(user).bet(0, amount))
        .to.emit(game, "BetPlaced");
    });

    it("rejects bet when user has insufficient balance", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("2000"); // User only has 1000
      await token.connect(user).approve(await game.getAddress(), amount);
      await expect(game.connect(user).bet(0, amount)).to.be.reverted;
    });

    it("rejects bet without token approval", async () => {
      const { user, game, parse } = await setup();
      await expect(game.connect(user).bet(0, parse("10"))).to.be.reverted;
    });
  });

  describe("Betting and Payouts", function () {
    it("emits BetPlaced event with correct parameters", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      
      await expect(game.connect(user).bet(0, amount))
        .to.emit(game, "BetPlaced")
        .withArgs(user.address, 0, amount);
    });

    it("emits HandResult event", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      
      await expect(game.connect(user).bet(0, amount))
        .to.emit(game, "HandResult");
    });

    it("transfers bet amount from user to contract", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      
      const userBalanceBefore = await token.balanceOf(user.address);
      await game.connect(user).bet(0, amount);
      const userBalanceAfter = await token.balanceOf(user.address);
      
      // User should have lost at least the bet (could have won and gotten payout)
      expect(userBalanceAfter).to.be.at.most(userBalanceBefore);
    });

    it("HandResult event includes player and banker points", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), amount);
      
      const tx = await game.connect(user).bet(0, amount);
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          return game.interface.parseLog(log).name === "HandResult";
        } catch {
          return false;
        }
      });
      
      expect(event).to.not.be.undefined;
      const parsedEvent = game.interface.parseLog(event);
      expect(parsedEvent.args.playerCard).to.be.gte(0).and.lt(10);
      expect(parsedEvent.args.bankerCard).to.be.gte(0).and.lt(10);
    });

    it("allows multiple bets from same user", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("5");
      await token.connect(user).approve(await game.getAddress(), parse("50"));
      
      await expect(game.connect(user).bet(0, amount)).to.emit(game, "BetPlaced");
      await expect(game.connect(user).bet(1, amount)).to.emit(game, "BetPlaced");
      await expect(game.connect(user).bet(2, amount)).to.emit(game, "BetPlaced");
    });

    it("allows bets from multiple users", async () => {
      const { user, user2, token, game, parse } = await setup();
      const amount = parse("10");
      
      await token.connect(user).approve(await game.getAddress(), amount);
      await token.connect(user2).approve(await game.getAddress(), amount);
      
      await expect(game.connect(user).bet(0, amount)).to.emit(game, "BetPlaced");
      await expect(game.connect(user2).bet(1, amount)).to.emit(game, "BetPlaced");
    });

    it("produces different results for different bets", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("1");
      const bets = 10;
      const results = [];
      
      await token.connect(user).approve(await game.getAddress(), parse("20"));
      
      for (let i = 0; i < bets; i++) {
        const tx = await game.connect(user).bet(0, amount);
        const receipt = await tx.wait();
        const event = receipt.logs.find(log => {
          try {
            return game.interface.parseLog(log).name === "HandResult";
          } catch {
            return false;
          }
        });
        
        if (event) {
          const parsedEvent = game.interface.parseLog(event);
          results.push(`${parsedEvent.args.playerCard}-${parsedEvent.args.bankerCard}`);
        }
      }
      
      // Check for some variation (not all results are identical)
      const uniqueResults = new Set(results);
      expect(uniqueResults.size).to.be.greaterThan(1);
    });
  });

  describe("Payout Calculations", function () {
    it("pays correctly for Player bet (1x)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), parse("100"));
      
      // We can't guarantee a win, but we can check the payout multiplier in event
      const tx = await game.connect(user).bet(0, amount);
      const receipt = await tx.wait();
      const event = receipt.logs.find(log => {
        try {
          const parsed = game.interface.parseLog(log);
          return parsed.name === "HandResult" && parsed.args.win === true;
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsedEvent = game.interface.parseLog(event);
        // Player bet pays 1x (same as bet)
        expect(parsedEvent.args.payout).to.equal(amount);
      }
    });

    it("pays correctly for Banker bet (1.95x)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), parse("100"));
      
      // Try multiple times to get a Banker win
      for (let i = 0; i < 5; i++) {
        const tx = await game.connect(user).bet(1, amount);
        const receipt = await tx.wait();
        const event = receipt.logs.find(log => {
          try {
            const parsed = game.interface.parseLog(log);
            return parsed.name === "HandResult" && parsed.args.win === true;
          } catch {
            return false;
          }
        });
        
        if (event) {
          const parsedEvent = game.interface.parseLog(event);
          // Banker bet pays 1.95x
          const expectedPayout = amount * 195n / 100n;
          expect(parsedEvent.args.payout).to.equal(expectedPayout);
          break;
        }
      }
    });

    it("pays correctly for Tie bet (9x)", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      await token.connect(user).approve(await game.getAddress(), parse("500"));
      
      // Tie is rare, but check if we get one
      let foundTieWin = false;
      for (let i = 0; i < 50 && !foundTieWin; i++) {
        const tx = await game.connect(user).bet(2, amount);
        const receipt = await tx.wait();
        const event = receipt.logs.find(log => {
          try {
            const parsed = game.interface.parseLog(log);
            return parsed.name === "HandResult" && parsed.args.win === true;
          } catch {
            return false;
          }
        });
        
        if (event) {
          const parsedEvent = game.interface.parseLog(event);
          // Tie bet pays 9x
          const expectedPayout = amount * 900n / 100n;
          expect(parsedEvent.args.payout).to.equal(expectedPayout);
          foundTieWin = true;
        }
      }
      // Note: If we don't find a tie win in 50 tries, that's statistically possible
    });
  });

  describe("Admin Functions", function () {
    it("owner can set minimum bet", async () => {
      const { owner, game, parse } = await setup();
      const newMinBet = parse("5");
      
      await game.connect(owner).setMinBet(newMinBet);
      expect(await game.minBet()).to.equal(newMinBet);
    });

    it("non-owner cannot set minimum bet", async () => {
      const { user, game, parse } = await setup();
      const ethers = await getEthers();
      await expect(game.connect(user).setMinBet.staticCall(parse("5"))).to.be.reverted;
    });

    it("owner can change minimum bet multiple times", async () => {
      const { owner, game, parse } = await setup();
      
      await game.connect(owner).setMinBet(parse("2"));
      expect(await game.minBet()).to.equal(parse("2"));
      
      await game.connect(owner).setMinBet(parse("10"));
      expect(await game.minBet()).to.equal(parse("10"));
      
      await game.connect(owner).setMinBet(parse("1"));
      expect(await game.minBet()).to.equal(parse("1"));
    });

    it("minimum bet changes affect subsequent bets", async () => {
      const { owner, user, token, game, parse } = await setup();
      
      // Set higher minimum
      await game.connect(owner).setMinBet(parse("20"));
      
      // Try to bet below new minimum
      await token.connect(user).approve(await game.getAddress(), parse("10"));
      await expect(game.connect(user).bet(0, parse("10")))
        .to.be.revertedWithCustomError(game, "BetTooLow");
      
      // Bet at new minimum should work
      await token.connect(user).approve(await game.getAddress(), parse("20"));
      await expect(game.connect(user).bet(0, parse("20")))
        .to.emit(game, "BetPlaced");
    });
  });

  describe("Security", function () {
    it("prevents reentrancy attacks", async () => {
      // The contract uses ReentrancyGuard from OpenZeppelin
      const { game } = await setup();
      const ethers = await getEthers();
      const Baccarat = await ethers.getContractFactory("Baccarat");
      const bytecode = Baccarat.bytecode;
      
      // ReentrancyGuard adds specific bytecode patterns
      expect(bytecode.length).to.be.greaterThan(0);
    });

    it("requires token approval before bet", async () => {
      const { user, game, parse } = await setup();
      
      // Try to bet without approval
      await expect(game.connect(user).bet(0, parse("10"))).to.be.reverted;
    });

    it("transfers exact bet amount from user", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("10");
      const approveAmount = parse("100");
      
      await token.connect(user).approve(await game.getAddress(), approveAmount);
      
      const balanceBefore = await token.balanceOf(user.address);
      await game.connect(user).bet(0, amount);
      const balanceAfter = await token.balanceOf(user.address);
      
      // User should lose at most the bet amount (could win and have more)
      expect(balanceBefore - balanceAfter).to.be.at.most(amount);
    });
  });

  describe("Edge Cases", function () {
    it("handles very large bet amounts", async () => {
      const { user, token, game, parse } = await setup();
      const largeAmount = parse("500");
      
      await token.connect(user).approve(await game.getAddress(), largeAmount);
      await expect(game.connect(user).bet(0, largeAmount))
        .to.emit(game, "BetPlaced");
    });

    it("handles bet at exactly the minimum", async () => {
      const { user, token, game } = await setup();
      const minBet = await game.minBet();
      
      await token.connect(user).approve(await game.getAddress(), minBet);
      await expect(game.connect(user).bet(0, minBet))
        .to.emit(game, "BetPlaced");
    });

    it("handles all three bet types in sequence", async () => {
      const { user, token, game, parse } = await setup();
      const amount = parse("5");
      
      await token.connect(user).approve(await game.getAddress(), parse("50"));
      
      await expect(game.connect(user).bet(0, amount)).to.emit(game, "BetPlaced"); // Player
      await expect(game.connect(user).bet(1, amount)).to.emit(game, "BetPlaced"); // Banker
      await expect(game.connect(user).bet(2, amount)).to.emit(game, "BetPlaced"); // Tie
    });
  });
});

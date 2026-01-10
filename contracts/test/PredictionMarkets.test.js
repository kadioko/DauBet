const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("PredictionMarkets", function () {
  let predictionMarkets, token, owner, user1, user2, resolver;
  
  beforeEach(async function () {
    const ethers = getEthers();
    [owner, user1, user2, resolver] = await ethers.getSigners();
    
    // Deploy TZS token
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    token = await Token.deploy("Test TZS", "TZS", owner.address);
    await token.waitForDeployment();
    
    // Deploy PredictionMarkets
    const PredictionMarkets = await ethers.getContractFactory("PredictionMarkets");
    predictionMarkets = await PredictionMarkets.deploy(await token.getAddress());
    await predictionMarkets.waitForDeployment();
    
    // Mint tokens to users
    const mintAmount = hre.ethers.parseEther("10000");
    await token.mint(user1.address, mintAmount);
    await token.mint(user2.address, mintAmount);
  });

  describe("Market Creation", function () {
    it("should create a binary prediction market", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour
      const resolutionTime = closingTime + 3600; // 2 hours total
      
      const tx = await predictionMarkets.connect(user1).createMarket(
        "Will Bitcoin reach $100k by end of year?",
        "Prediction on Bitcoin price reaching $100,000 USD",
        0, // Crypto category
        ["Yes", "No"],
        closingTime,
        resolutionTime,
        resolver.address,
        "https://example.com/btc.jpg",
        ["bitcoin", "crypto", "price"]
      );
      
      await expect(tx)
        .to.emit(predictionMarkets, "MarketCreated")
        .withArgs(1, user1.address, "Will Bitcoin reach $100k by end of year?", 0, closingTime);
      
      const market = await predictionMarkets.markets(1);
      expect(market.title).to.equal("Will Bitcoin reach $100k by end of year?");
      expect(market.category).to.equal(0); // Crypto
      expect(market.creator).to.equal(user1.address);
      expect(market.resolver).to.equal(resolver.address);
    });

    it("should create a multiple outcome market", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600;
      const resolutionTime = closingTime + 3600;
      
      await predictionMarkets.connect(user1).createMarket(
        "Who will win the championship?",
        "Predict the championship winner",
        0, // Sports category  
        ["Team A", "Team B", "Team C", "Team D"],
        closingTime,
        resolutionTime,
        resolver.address,
        "",
        ["sports", "championship"]
      );
      
      const market = await predictionMarkets.markets(1);
      // Note: outcomes array is not returned from public mapping getter
      // We can verify the market was created by checking other fields
      expect(market.outcomeType).to.equal(1); // Multiple
      expect(market.id).to.equal(1);
    });

    it("should reject invalid market parameters", async function () {
      const pastTime = Math.floor(Date.now() / 1000) - 3600;
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      
      // Invalid closing time (in past)
      await expect(
        predictionMarkets.connect(user1).createMarket(
          "Test Market",
          "Description",
          0,
          ["Yes", "No"],
          pastTime,
          futureTime,
          resolver.address,
          "",
          []
        )
      ).to.be.revertedWithCustomError(predictionMarkets, "InvalidTimeframe");
      
      // Invalid resolution time (before closing)
      await expect(
        predictionMarkets.connect(user1).createMarket(
          "Test Market", 
          "Description",
          0,
          ["Yes", "No"],
          futureTime,
          pastTime,
          resolver.address,
          "",
          []
        )
      ).to.be.revertedWithCustomError(predictionMarkets, "InvalidTimeframe");
    });
  });

  describe("Betting", function () {
    let marketId;
    
    beforeEach(async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600;
      const resolutionTime = closingTime + 3600;
      
      await predictionMarkets.connect(user1).createMarket(
        "Test Market",
        "Description", 
        0,
        ["Yes", "No"],
        closingTime,
        resolutionTime,
        resolver.address,
        "",
        []
      );
      marketId = 1;
    });

    it("should place bets on market outcomes", async function () {
      const betAmount = hre.ethers.parseEther("100");
      
      // Approve tokens
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount);
      
      // Place bet
      const tx = await predictionMarkets.connect(user1).placeBet(marketId, 0, betAmount);
      
      await expect(tx)
        .to.emit(predictionMarkets, "BetPlaced")
        .withArgs(marketId, user1.address, 0, betAmount, betAmount); // First bet gets 1:1 shares
      
      // Check market state
      const market = await predictionMarkets.markets(marketId);
      // Note: totalBets array is not returned from public mapping getter
      expect(market.totalVolume).to.equal(betAmount);
      
      // Check user shares
      const userShares = await predictionMarkets.userShares(marketId, 0, user1.address);
      expect(userShares).to.equal(betAmount);
    });

    it("should calculate shares based on market odds", async function () {
      const betAmount1 = hre.ethers.parseEther("100");
      const betAmount2 = hre.ethers.parseEther("50");
      
      // First bet (1:1 ratio)
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount1);
      await predictionMarkets.connect(user1).placeBet(marketId, 0, betAmount1);
      
      // Second bet on same outcome (should get fewer shares due to odds)
      await token.connect(user2).approve(await predictionMarkets.getAddress(), betAmount2);
      const shares = await predictionMarkets.calculateShares(marketId, 0, betAmount2);
      
      expect(shares).to.be.lt(betAmount2); // Should get fewer shares
    });

    it("should reject bets on closed markets", async function () {
      // Create market with valid times first
      const closingTime = Math.floor(Date.now() / 1000) + 60; // 1 minute from now
      const resolutionTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      
      await predictionMarkets.connect(user1).createMarket(
        "Expired Market",
        "Description",
        0,
        ["Yes", "No"], 
        closingTime,
        resolutionTime,
        resolver.address,
        "",
        []
      );
      
      // Close the market manually
      await predictionMarkets.connect(owner).emergencyCloseMarket(2);
      
      const betAmount = hre.ethers.parseEther("100");
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount);
      
      await expect(
        predictionMarkets.connect(user1).placeBet(2, 0, betAmount)
      ).to.be.revertedWithCustomError(predictionMarkets, "MarketClosed");
    });

    it("should reject bets below minimum", async function () {
      const lowBet = hre.ethers.parseEther("0.5"); // Below 1 TZS minimum
      
      await token.connect(user1).approve(await predictionMarkets.getAddress(), lowBet);
      
      await expect(
        predictionMarkets.connect(user1).placeBet(marketId, 0, lowBet)
      ).to.be.revertedWithCustomError(predictionMarkets, "MinimumBetNotMet");
    });
  });

  describe("Market Resolution", function () {
    let marketId;
    
    beforeEach(async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const resolutionTime = closingTime + 3600; // 2 hours from now
      
      await predictionMarkets.connect(user1).createMarket(
        "Test Market",
        "Description",
        0, 
        ["Yes", "No"],
        closingTime,
        resolutionTime,
        resolver.address,
        "",
        []
      );
      marketId = 1;
      
      // Place some bets
      const betAmount = hre.ethers.parseEther("100");
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount);
      await token.connect(user2).approve(await predictionMarkets.getAddress(), betAmount);
      
      await predictionMarkets.connect(user1).placeBet(marketId, 0, betAmount); // Bet on "Yes"
      await predictionMarkets.connect(user2).placeBet(marketId, 1, betAmount); // Bet on "No"
      
      // Close the market manually to allow resolution
      await predictionMarkets.connect(owner).emergencyCloseMarket(marketId);
    });

    it("should allow authorized resolver to resolve market", async function () {
      const tx = await predictionMarkets.connect(resolver).resolveMarket(marketId, 0);
      
      await expect(tx)
        .to.emit(predictionMarkets, "MarketResolved")
        .withArgs(marketId, 0, resolver.address);
      
      const market = await predictionMarkets.markets(marketId);
      expect(market.status).to.equal(2); // Resolved
      expect(market.resolvedOutcome).to.equal(0);
    });

    it("should reject resolution from unauthorized addresses", async function () {
      await expect(
        predictionMarkets.connect(user1).resolveMarket(marketId, 0)
      ).to.be.revertedWithCustomError(predictionMarkets, "UnauthorizedResolver");
    });
  });

  describe("Winnings Claims", function () {
    let marketId;
    
    beforeEach(async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const resolutionTime = closingTime + 3600; // 2 hours from now
      
      await predictionMarkets.connect(user1).createMarket(
        "Test Market",
        "Description",
        0,
        ["Yes", "No"],
        closingTime, 
        resolutionTime,
        resolver.address,
        "",
        []
      );
      marketId = 1;
      
      // Place bets
      const betAmount = hre.ethers.parseEther("100");
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount);
      await token.connect(user2).approve(await predictionMarkets.getAddress(), betAmount);
      
      await predictionMarkets.connect(user1).placeBet(marketId, 0, betAmount); // Winner
      await predictionMarkets.connect(user2).placeBet(marketId, 1, betAmount); // Loser
      
      // Close and resolve market
      await predictionMarkets.connect(owner).emergencyCloseMarket(marketId);
      await predictionMarkets.connect(resolver).resolveMarket(marketId, 0); // "Yes" wins
    });

    it("should allow winners to claim winnings", async function () {
      const initialBalance = await token.balanceOf(user1.address);
      
      const tx = await predictionMarkets.connect(user1).claimWinnings(marketId);
      
      await expect(tx).to.emit(predictionMarkets, "WinningsClaimed");
      
      const finalBalance = await token.balanceOf(user1.address);
      expect(finalBalance).to.be.gt(initialBalance); // Should receive winnings
      
      // Check user stats updated
      const stats = await predictionMarkets.userStats(user1.address);
      expect(stats.winCount).to.equal(1);
    });

    it("should not pay out to losers", async function () {
      const initialBalance = await token.balanceOf(user2.address);
      
      // User2 bet on losing outcome, should get nothing
      await predictionMarkets.connect(user2).claimWinnings(marketId);
      
      const finalBalance = await token.balanceOf(user2.address);
      expect(finalBalance).to.equal(initialBalance); // No change
    });
  });

  describe("Liquidity Management", function () {
    let marketId;
    
    beforeEach(async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600;
      const resolutionTime = closingTime + 3600;
      
      await predictionMarkets.connect(user1).createMarket(
        "Test Market",
        "Description",
        0,
        ["Yes", "No"],
        closingTime,
        resolutionTime, 
        resolver.address,
        "",
        []
      );
      marketId = 1;
    });

    it("should allow liquidity provision", async function () {
      const liquidityAmount = hre.ethers.parseEther("1000");
      
      await token.connect(user1).approve(await predictionMarkets.getAddress(), liquidityAmount);
      
      const tx = await predictionMarkets.connect(user1).addLiquidity(marketId, liquidityAmount);
      
      await expect(tx)
        .to.emit(predictionMarkets, "LiquidityAdded")
        .withArgs(marketId, user1.address, liquidityAmount);
      
      const liquidity = await predictionMarkets.marketLiquidity(marketId);
      expect(liquidity).to.equal(liquidityAmount);
    });
  });

  describe("Market Analytics", function () {
    it("should calculate market odds correctly", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 3600;
      const resolutionTime = closingTime + 3600;
      
      await predictionMarkets.connect(user1).createMarket(
        "Test Market",
        "Description", 
        0,
        ["Yes", "No"],
        closingTime,
        resolutionTime,
        resolver.address,
        "",
        []
      );
      
      // No bets yet - should be 50/50
      let odds = await predictionMarkets.getMarketOdds(1);
      expect(odds[0]).to.equal(hre.ethers.parseEther("0.5"));
      expect(odds[1]).to.equal(hre.ethers.parseEther("0.5"));
      
      // Place asymmetric bets
      const betAmount1 = hre.ethers.parseEther("300");
      const betAmount2 = hre.ethers.parseEther("100");
      
      await token.connect(user1).approve(await predictionMarkets.getAddress(), betAmount1);
      await token.connect(user2).approve(await predictionMarkets.getAddress(), betAmount2);
      
      await predictionMarkets.connect(user1).placeBet(1, 0, betAmount1); // 75% of volume
      await predictionMarkets.connect(user2).placeBet(1, 1, betAmount2); // 25% of volume
      
      // Check updated odds
      odds = await predictionMarkets.getMarketOdds(1);
      expect(odds[0]).to.equal(hre.ethers.parseEther("0.75")); // 75%
      expect(odds[1]).to.equal(hre.ethers.parseEther("0.25")); // 25%
    });
  });
});

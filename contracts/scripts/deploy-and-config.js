const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");
const { validateEnvironment } = require("./validate-env.js");

async function main() {
  // Validate environment before deployment
  const network = await ethers.provider.getNetwork();
  validateEnvironment(network.name || 'unknown');

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy TanzanianStablecoin
  const TanzanianStablecoin = await ethers.getContractFactory("TanzanianStablecoin");
  const tzs = await TanzanianStablecoin.deploy("Tanzanian Shilling Stablecoin", "TZS", deployer.address);
  await tzs.waitForDeployment();
  const tzsAddress = await tzs.getAddress();
  console.log("TanzanianStablecoin deployed to:", tzsAddress);

  // Mint initial supply to deployer
  console.log("Minting initial TZS tokens...");
  const mintTx = await tzs.mint(deployer.address, ethers.parseEther("1000000")); // 1M TZS
  await mintTx.wait();
  console.log("Minted 1,000,000 TZS to deployer");

  // Deploy DiceRoll
  const DiceRoll = await ethers.getContractFactory("DiceRoll");
  const diceRoll = await DiceRoll.deploy(tzsAddress);
  await diceRoll.waitForDeployment();
  const diceAddress = await diceRoll.getAddress();
  console.log("DiceRoll deployed to:", diceAddress);

  // Deploy CoinFlip
  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const coinFlip = await CoinFlip.deploy(tzsAddress);
  await coinFlip.waitForDeployment();
  const flipAddress = await coinFlip.getAddress();
  console.log("CoinFlip deployed to:", flipAddress);

  // Deploy Roulette
  const Roulette = await ethers.getContractFactory("Roulette");
  const roulette = await Roulette.deploy(tzsAddress);
  await roulette.waitForDeployment();
  const rouletteAddress = await roulette.getAddress();
  console.log("Roulette deployed to:", rouletteAddress);

  // Deploy Baccarat
  const Baccarat = await ethers.getContractFactory("Baccarat");
  const baccarat = await Baccarat.deploy(tzsAddress);
  await baccarat.waitForDeployment();
  const baccaratAddress = await baccarat.getAddress();
  console.log("Baccarat deployed to:", baccaratAddress);

  // Deploy Blackjack
  const Blackjack = await ethers.getContractFactory("Blackjack");
  const blackjack = await Blackjack.deploy(tzsAddress);
  await blackjack.waitForDeployment();
  const blackjackAddress = await blackjack.getAddress();
  console.log("Blackjack deployed to:", blackjackAddress);

  // Deploy Slots
  const Slots = await ethers.getContractFactory("Slots");
  const slots = await Slots.deploy(tzsAddress);
  await slots.waitForDeployment();
  const slotsAddress = await slots.getAddress();
  console.log("Slots deployed to:", slotsAddress);

  // Deploy SportsBetting
  const SportsBetting = await ethers.getContractFactory("SportsBetting");
  const sportsBetting = await SportsBetting.deploy(
    ethers.ZeroAddress, // oracle address (placeholder)
    ethers.ZeroAddress, // oracle job id (placeholder)
    0,                  // oracle fee (placeholder)
    tzsAddress
  );
  await sportsBetting.waitForDeployment();
  const bettingAddress = await sportsBetting.getAddress();
  console.log("SportsBetting deployed to:", bettingAddress);

  // Deploy PredictionMarkets
  const PredictionMarkets = await ethers.getContractFactory("PredictionMarkets");
  const predictionMarkets = await PredictionMarkets.deploy(tzsAddress);
  await predictionMarkets.waitForDeployment();
  const predictionMarketsAddress = await predictionMarkets.getAddress();
  console.log("PredictionMarkets deployed to:", predictionMarketsAddress);

  // Create contract addresses configuration
  const contractAddresses = {
    TZS_ADDRESS: tzsAddress,
    DICE_ADDRESS: diceAddress,
    FLIP_ADDRESS: flipAddress,
    ROULETTE_ADDRESS: rouletteAddress,
    BACCARAT_ADDRESS: baccaratAddress,
    BLACKJACK_ADDRESS: blackjackAddress,
    SLOTS_ADDRESS: slotsAddress,
    BETTING_ADDRESS: bettingAddress,
    PREDICTION_MARKETS_ADDRESS: predictionMarketsAddress,
    NETWORK_ID: (await ethers.provider.getNetwork()).chainId.toString()
  };

  // Write to JSON file for frontend consumption
  const configPath = path.join(__dirname, "../../frontend/src/contractAddresses.json");
  fs.writeFileSync(configPath, JSON.stringify(contractAddresses, null, 2));
  console.log("\n📄 Contract addresses saved to:", configPath);

  // Also create a JavaScript constants file
  const jsConfigPath = path.join(__dirname, "../../frontend/src/contractConfig.js");
  const jsConfig = `// Auto-generated contract configuration
export const CONTRACT_ADDRESSES = ${JSON.stringify(contractAddresses, null, 2)};

export const TZS_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)"
];

export const CASINO_GAME_ABI = [
  "function bet(uint256) payable",
  "function bet(uint256, uint256) payable", 
  "function bet(uint256, uint256, uint256) payable",
  "function startGame(uint256) payable",
  "function hit()",
  "function stand()",
  "function spin(uint256) payable"
];

export const SPORTS_BETTING_ABI = [
  "function placeBet(uint256 gameId, uint8 betType, uint256 amount)",
  "function createGame(string memory description, uint256 startTime)",
  "function resolveGame(uint256 gameId, uint8 winner)"
];

export const PREDICTION_MARKETS_ABI = [
  "function createMarket(string memory title, string memory description, uint8 category, string[] memory outcomes, uint256 closingTime, uint256 resolutionTime) returns (uint256)",
  "function placeBet(uint256 marketId, uint256 outcomeIndex, uint256 amount)",
  "function resolveMarket(uint256 marketId, uint256 winningOutcome)",
  "function claimWinnings(uint256 marketId)",
  "function getMarket(uint256 marketId) view returns (tuple)",
  "function getMarketCount() view returns (uint256)",
  "function getUserBet(uint256 marketId, address user) view returns (uint256, uint256)",
  "event MarketCreated(uint256 indexed marketId, string title, uint8 category, uint256 closingTime)",
  "event BetPlaced(uint256 indexed marketId, address indexed user, uint256 outcomeIndex, uint256 amount)",
  "event MarketResolved(uint256 indexed marketId, uint256 winningOutcome)",
  "event WinningsClaimed(uint256 indexed marketId, address indexed user, uint256 amount)"
];
`;

  fs.writeFileSync(jsConfigPath, jsConfig);
  console.log("📄 JavaScript config saved to:", jsConfigPath);

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Summary:");
  Object.entries(contractAddresses).forEach(([key, value]) => {
    if (key !== 'NETWORK_ID') {
      console.log(`${key}: ${value}`);
    }
  });
  console.log(`Network ID: ${contractAddresses.NETWORK_ID}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

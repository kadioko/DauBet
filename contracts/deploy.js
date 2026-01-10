const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy TanzanianStablecoin
  const TanzanianStablecoin = await ethers.getContractFactory("TanzanianStablecoin");
  const coinName = "Tanzanian Shilling Stablecoin";
  const coinSymbol = "TZS";
  const tzs = await TanzanianStablecoin.deploy(coinName, coinSymbol, deployer.address);
  await tzs.waitForDeployment();
  const tzsAddress = await tzs.getAddress();
  console.log("TanzanianStablecoin deployed to:", tzsAddress);

  // Mint some tokens to deployer for testing
  const mintAmount = ethers.parseEther("10000"); // 10k TZS
  const mintTx = await tzs.mint(deployer.address, mintAmount);
  await mintTx.wait();
  console.log("Minted", ethers.formatEther(mintAmount), "TZS to deployer");

  // Deploy casino games using TZS
  const DiceRoll = await ethers.getContractFactory("DiceRoll");
  const dice = await DiceRoll.deploy(tzsAddress);
  await dice.waitForDeployment();
  console.log("DiceRoll deployed to:", await dice.getAddress());

  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const flip = await CoinFlip.deploy(tzsAddress);
  await flip.waitForDeployment();
  console.log("CoinFlip deployed to:", await flip.getAddress());

  const Roulette = await ethers.getContractFactory("Roulette");
  const roul = await Roulette.deploy(tzsAddress);
  await roul.waitForDeployment();
  console.log("Roulette deployed to:", await roul.getAddress());

  // For SPORT tendency betting, use dummy for chainlink
  const linkAddr = ethers.ZeroAddress;
  const router = ethers.ZeroAddress;
  const subId = 0;
  const SportsBetting = await ethers.getContractFactory("SportsBetting");
  const betting = await SportsBetting.deploy(linkAddr, router, subId, tzsAddress);
  await betting.waitForDeployment();
  console.log("SportsBetting deployed to:", await betting.getAddress());

  console.log("Ready for frontend integration");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

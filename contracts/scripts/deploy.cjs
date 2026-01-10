const hre = require("hardhat");

async function main() {
  const { ethers } = hre;
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  // TanzanianStablecoin
  const TanzanianStablecoin = await ethers.getContractFactory("TanzanianStablecoin");
  const tzs = await TanzanianStablecoin.deploy("Tanzanian Shilling Stablecoin", "TZS", deployer.address);
  await tzs.waitForDeployment();
  const tzsAddress = await tzs.getAddress();
  console.log("TanzanianStablecoin:", tzsAddress);

  // Mint 10k TZS
  const mintTx = await tzs.mint(deployer.address, ethers.parseEther("10000"));
  await mintTx.wait();

  // Deploy games
  const DiceRoll = await ethers.getContractFactory("DiceRoll");
  const dice = await DiceRoll.deploy(tzsAddress);
  await dice.waitForDeployment();
  console.log("DiceRoll:", await dice.getAddress());

  const CoinFlip = await ethers.getContractFactory("CoinFlip");
  const flip = await CoinFlip.deploy(tzsAddress);
  await flip.waitForDeployment();
  console.log("CoinFlip:", await flip.getAddress());

  const Roulette = await ethers.getContractFactory("Roulette");
  const roul = await Roulette.deploy(tzsAddress);
  await roul.waitForDeployment();
  console.log("Roulette:", await roul.getAddress());

  const Baccarat = await ethers.getContractFactory("Baccarat");
  const baccarat = await Baccarat.deploy(tzsAddress);
  await baccarat.waitForDeployment();
  console.log("Baccarat:", await baccarat.getAddress());

  const Blackjack = await ethers.getContractFactory("Blackjack");
  const blackjack = await Blackjack.deploy(tzsAddress);
  await blackjack.waitForDeployment();
  console.log("Blackjack:", await blackjack.getAddress());

  const Slots = await ethers.getContractFactory("Slots");
  const slots = await Slots.deploy(tzsAddress);
  await slots.waitForDeployment();
  console.log("Slots:", await slots.getAddress());

  const SportsBetting = await ethers.getContractFactory("SportsBetting");
  const betting = await SportsBetting.deploy(ethers.ZeroAddress, ethers.ZeroAddress, 0, tzsAddress);
  await betting.waitForDeployment();
  console.log("SportsBetting:", await betting.getAddress());

  console.log("Deployment complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

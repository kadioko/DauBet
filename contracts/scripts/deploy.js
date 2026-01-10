import hre from "hardhat";

async function main() {
  const [deployer] = await hre.viem.getWalletClients();
  console.log("Deploying contracts with account:", deployer.account.address);

  // Deploy TanzanianStablecoin
  const coinName = "Tanzanian Shilling Stablecoin";
  const coinSymbol = "TZS";
  const tzs = await hre.viem.deployContract("TanzanianStablecoin", [coinName, coinSymbol, deployer.account.address]);
  const tzsAddress = tzs.address;
  console.log("TanzanianStablecoin deployed to:", tzsAddress);

  // Mint some tokens to deployer for testing
  const tzsClient = await hre.viem.getContractAt("TanzanianStablecoin", tzsAddress, { walletClient: deployer });
  const mintAmount = 10000n * 10n ** 18n; // 10k TZS with 18 decimals
  await tzsClient.write.mint([deployer.account.address, mintAmount]);
  console.log("Minted 10000 TZS to deployer");

  // Deploy casino games using TZS
  const dice = await hre.viem.deployContract("DiceRoll", [tzsAddress]);
  console.log("DiceRoll deployed to:", dice.address);

  const flip = await hre.viem.deployContract("CoinFlip", [tzsAddress]);
  console.log("CoinFlip deployed to:", flip.address);

  const roul = await hre.viem.deployContract("Roulette", [tzsAddress]);
  console.log("Roulette deployed to:", roul.address);

  const baccarat = await hre.viem.deployContract("Baccarat", [tzsAddress]);
  console.log("Baccarat deployed to:", baccarat.address);

  const blackjack = await hre.viem.deployContract("Blackjack", [tzsAddress]);
  console.log("Blackjack deployed to:", blackjack.address);

  const slots = await hre.viem.deployContract("Slots", [tzsAddress]);
  console.log("Slots deployed to:", slots.address);

  // Sports Betting (stubbed Chainlink args)
  const linkAddr = "0x0000000000000000000000000000000000000000";
  const router = "0x0000000000000000000000000000000000000000";
  const subId = 0n;
  const betting = await hre.viem.deployContract("SportsBetting", [linkAddr, router, subId, tzsAddress]);
  console.log("SportsBetting deployed to:", betting.address);

  console.log("Ready for frontend integration");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

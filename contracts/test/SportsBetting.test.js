const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("SportsBetting", function () {
  async function deployAll() {
    const ethers = getEthers();
    const parse = (v) => ethers.parseEther(v);
    const [owner, user] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    const token = await Token.deploy("TZS", "TZS", owner.address);
    await token.waitForDeployment();

    const link = ethers.ZeroAddress; // stub
    const router = ethers.ZeroAddress; // stub
    const subId = 0n;

    const Sports = await ethers.getContractFactory("SportsBetting");
    const sports = await Sports.deploy(link, router, subId, await token.getAddress());
    await sports.waitForDeployment();

    // Fund user
    await token.mint(user.address, parse("1000"));

    return { ethers, parse, owner, user, token, sports };
  }

  it("owner can create game and emits events", async () => {
    const { sports } = await deployAll();
    await expect(
      sports.createGame(0, "PL", "Arsenal", "Chelsea", 200, 220)
    ).to.emit(sports, "GameCreated");
  });

  it("non-owner cannot settle game", async () => {
    const { sports, user } = await deployAll();
    await sports.createGame(0, "PL", "Arsenal", "Chelsea", 200, 220);
    await expect(sports.connect(user).settleGame(1, 1)).to.be.revertedWithCustomError(sports, "NotAuthorized");
  });

  it("placeBet reverts when below min bet and succeeds otherwise", async () => {
    const { sports, token, user, parse } = await deployAll();
    await sports.createGame(0, "PL", "Arsenal", "Chelsea", 200, 220);

    await token.connect(user).approve(await sports.getAddress(), parse("0.5"));
    await expect(sports.connect(user).placeBet(1, 1, parse("0.5")))
      .to.be.revertedWithCustomError(sports, "BetAmountTooLow");

    const amt = parse("5");
    await token.connect(user).approve(await sports.getAddress(), amt);
    await expect(sports.connect(user).placeBet(1, 2, amt)).to.emit(sports, "BetPlaced");
  });

  it("requestOddsUpdate reverts within cooldown (RequestInProgress)", async () => {
    const { sports } = await deployAll();
    await sports.createGame(0, "PL", "Arsenal", "Chelsea", 200, 220);
    await expect(
      sports.requestOddsUpdate(1, "https://api.example.com/odds")
    ).to.be.revertedWithCustomError(sports, "RequestInProgress");
  });
});

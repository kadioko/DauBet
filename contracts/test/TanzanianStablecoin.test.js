const { expect } = require("chai");
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

describe("TanzanianStablecoin", function () {
  it("deploys with correct metadata and owner", async function () {
    const ethers = getEthers();
    const [owner] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    const token = await Token.deploy("Tanzanian Shilling Stablecoin", "TZS", owner.address);
    await token.waitForDeployment();

    expect(await token.name()).to.equal("Tanzanian Shilling Stablecoin");
    expect(await token.symbol()).to.equal("TZS");
    expect(await token.decimals()).to.equal(18);
    expect(await token.owner()).to.equal(owner.address);
  });

  it("owner can mint and respects MAX_SUPPLY", async function () {
    const ethers = getEthers();
    const [owner, user] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    const token = await Token.deploy("TZS", "TZS", owner.address);
    await token.waitForDeployment();

    const amt = ethers.parseEther("1000");
    await expect(token.mint(user.address, amt)).to.not.be.reverted;
    expect(await token.balanceOf(user.address)).to.equal(amt);

    const max = await token.MAX_SUPPLY();
    await expect(token.mint(owner.address, max - amt)).to.not.be.reverted;
    await expect(token.mint(owner.address, 1n)).to.be.revertedWithCustomError(token, "MaxSupplyExceeded");
  });

  it("burn and burnFrom work with allowance", async function () {
    const ethers = getEthers();
    const [owner, user, spender] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("TanzanianStablecoin");
    const token = await Token.deploy("TZS", "TZS", owner.address);
    await token.waitForDeployment();

    const amt = ethers.parseEther("100");
    await token.mint(user.address, amt);

    await token.connect(user).burn(ethers.parseEther("10"));
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("90"));

    await token.connect(user).approve(spender.address, ethers.parseEther("20"));
    await token.connect(spender).burnFrom(user.address, ethers.parseEther("20"));
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseEther("70"));
  });
});

// Hardhat 2.x compatible helper
const hre = require("hardhat");

function getEthers() {
  return hre.ethers;
}

module.exports = {
  getEthers,
  hre
};

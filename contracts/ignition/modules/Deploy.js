import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("DauBetDeploy", (m) => {
  const deployer = m.getAccount(0);

  const tzs = m.contract(
    "TanzanianStablecoin",
    ["Tanzanian Shilling Stablecoin", "TZS", deployer]
  );

  const dice = m.contract("DiceRoll", [tzs]);
  const flip = m.contract("CoinFlip", [tzs]);
  const roul = m.contract("Roulette", [tzs]);
  const baccarat = m.contract("Baccarat", [tzs]);
  const blackjack = m.contract("Blackjack", [tzs]);
  const slots = m.contract("Slots", [tzs]);

  const zero = "0x0000000000000000000000000000000000000000";
  const betting = m.contract("SportsBetting", [zero, zero, 0n, tzs]);

  return { tzs, dice, flip, roul, baccarat, blackjack, slots, betting };
});

// Contract configuration - uses environment variables with fallbacks
const getEnvOrDefault = (key, defaultValue) => {
  return process.env[key] || defaultValue;
};

export const CONTRACT_ADDRESSES = {
  "TZS_ADDRESS": getEnvOrDefault("REACT_APP_TZS_ADDRESS", "0x99b3f59614C4552F58FCE2e35858fFC5f939f1f4"),
  "DICE_ADDRESS": getEnvOrDefault("REACT_APP_DICE_ADDRESS", "0xC73650CB651bc26815d67d8b07b9cA547d9715e3"),
  "FLIP_ADDRESS": getEnvOrDefault("REACT_APP_FLIP_ADDRESS", "0xB3807d843365A678e3466B9ae218813Fdb38Aa9C"),
  "ROULETTE_ADDRESS": getEnvOrDefault("REACT_APP_ROULETTE_ADDRESS", "0xdD84BFCeA36B27eD01A54756Ae548C6729d2DED9"),
  "BACCARAT_ADDRESS": getEnvOrDefault("REACT_APP_BACCARAT_ADDRESS", "0x7c7d4Cff3c0220CA0642e457E1958F0baac9D516"),
  "BLACKJACK_ADDRESS": getEnvOrDefault("REACT_APP_BLACKJACK_ADDRESS", "0xDD2777acfAe7c71356569a6138e44f48bc334d58"),
  "SLOTS_ADDRESS": getEnvOrDefault("REACT_APP_SLOTS_ADDRESS", "0x9084397c52e772c164bDC6AF92c72B499eFfe069"),
  "BETTING_ADDRESS": getEnvOrDefault("REACT_APP_BETTING_ADDRESS", "0x7D78c6334D296dfFDd422FA3afc7f505322e8e2C"),
  "PREDICTION_MARKETS_ADDRESS": getEnvOrDefault("REACT_APP_PREDICTION_MARKETS_ADDRESS", "0x984Ef0252A678CF4E98c81F7132F5fEE134A306d"),
  "HOUSE_POOL_ADDRESS": getEnvOrDefault("REACT_APP_HOUSE_POOL_ADDRESS", ""),
  "REFERRAL_ADDRESS": getEnvOrDefault("REACT_APP_REFERRAL_ADDRESS", ""),
  "NETWORK_ID": getEnvOrDefault("REACT_APP_NETWORK_ID", "84532")
};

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

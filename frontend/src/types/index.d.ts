// Type definitions for DauBet

import { ethers } from 'ethers';

// Wallet Types
export interface WalletState {
  account: string | null;
  balance: string;
  signer: ethers.Signer | null;
  provider: ethers.BrowserProvider | null;
  network: NetworkInfo | null;
}

export interface NetworkInfo {
  chainId: bigint;
  name: string;
}

// Contract Types
export interface ContractAddresses {
  TZS_ADDRESS: string;
  BETTING_ADDRESS: string;
  DICE_ADDRESS: string;
  FLIP_ADDRESS: string;
  ROULETTE_ADDRESS: string;
  BACCARAT_ADDRESS: string;
  BLACKJACK_ADDRESS: string;
  SLOTS_ADDRESS: string;
  PREDICTION_MARKETS_ADDRESS: string;
  HOUSE_POOL_ADDRESS: string;
  REFERRAL_ADDRESS: string;
}

// Game Types
export type GameCategory = 'sports' | 'casino' | 'prediction';
export type LayoutStyle = 'enhanced' | 'modern';
export type ActiveView = 'play' | 'history' | 'admin';

export interface CasinoGame {
  id: string;
  name: string;
  description: string;
  minBet: number;
  maxBet: number;
  payout: string;
}

// Sports Betting Types
export interface SportMatch {
  id: number;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeOdds: number;
  drawOdds?: number;
  awayOdds: number;
  time: string;
  live: boolean;
  homeScore?: number;
  awayScore?: number;
}

export interface BetSlipItem {
  matchId: number;
  homeTeam: string;
  awayTeam: string;
  betType: 'home' | 'away' | 'draw';
  odds: number;
  amount: string;
}

// Prediction Market Types
export interface PredictionMarket {
  id: number;
  title: string;
  description: string;
  category: string;
  outcomes: string[];
  totalVolume: string;
  closingTime: number;
  resolutionTime: number;
  status: MarketStatus;
  resolvedOutcome?: number;
}

export type MarketStatus = 'active' | 'closed' | 'resolved' | 'disputed';

export interface MarketBet {
  marketId: number;
  outcome: number;
  amount: string;
  shares: string;
}

// Transaction Types
export interface Transaction {
  hash: string;
  type: 'bet' | 'game' | 'prediction' | 'claim';
  game: string;
  amount: string;
  payout: string;
  result: 'win' | 'loss' | 'pending';
  timestamp: number;
}

// API Types
export interface CryptoPrice {
  id: string;
  name: string;
  price: number;
  change24h: number;
  marketCap: number;
}

export interface NewsArticle {
  title: string;
  description: string;
  source: string;
  url: string;
  image: string | null;
  publishedAt: string;
}

// Language Types
export type SupportedLanguage = 'en' | 'sw' | 'fr' | 'es' | 'pt';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

// Component Props Types
export interface CasinoProps {
  playCasino: (address: string, fn: string, params: any[], type: string) => Promise<void>;
  isApproving: boolean;
  loading: boolean;
  account?: string;
  addresses: Partial<ContractAddresses>;
}

export interface SportsBettingProps {
  placeSportsBet: (gameId: number, betType: number, amount: string) => Promise<void>;
  isApproving: boolean;
  loading: boolean;
  bettingAddress: string;
}

export interface PredictionMarketsProps {
  signer: ethers.Signer | null;
  account: string | null;
  contractAddresses: ContractAddresses;
}

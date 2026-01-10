/**
 * Unified API Utilities
 * Combines all external API integrations
 */

import * as coingecko from './coingecko';
import * as footballData from './footballData';
import * as nbaApi from './nbaApi';
import * as newsApi from './newsApi';

// Re-export individual APIs
export { coingecko, footballData, nbaApi, newsApi };

/**
 * Fetch all data needed for the dashboard
 */
export const fetchDashboardData = async () => {
  const [cryptoPrices, sportsNews, cryptoNews] = await Promise.all([
    coingecko.getCryptoPrices(),
    newsApi.getSportsNews(),
    newsApi.getCryptoNews(),
  ]);

  return {
    crypto: coingecko.formatForPredictionMarket(cryptoPrices),
    sportsNews,
    cryptoNews,
    timestamp: Date.now(),
  };
};

/**
 * Fetch all sports data
 */
export const fetchSportsData = async () => {
  const [footballMatches, nbaGames, sportsNews] = await Promise.all([
    footballData.getUpcomingMatches(),
    nbaApi.getTodaysGames(),
    newsApi.getSportsNews(),
  ]);

  return {
    football: footballMatches.map(footballData.formatForBetting),
    basketball: nbaGames.map(nbaApi.formatForBetting),
    news: sportsNews,
    timestamp: Date.now(),
  };
};

/**
 * Fetch crypto market data for prediction markets
 */
export const fetchCryptoMarketData = async () => {
  const [prices, trending, news] = await Promise.all([
    coingecko.getCryptoPrices([
      'bitcoin', 'ethereum', 'solana', 'cardano', 
      'polkadot', 'avalanche-2', 'chainlink', 'polygon'
    ]),
    coingecko.getTrendingCoins(),
    newsApi.getCryptoNews(),
  ]);

  return {
    prices: coingecko.formatForPredictionMarket(prices),
    trending,
    news,
    timestamp: Date.now(),
  };
};

/**
 * API Status check
 */
export const checkApiStatus = async () => {
  const status = {
    coingecko: false,
    footballData: false,
    nba: false,
    news: false,
  };

  try {
    const prices = await coingecko.getCryptoPrices(['bitcoin']);
    status.coingecko = !!prices?.bitcoin;
  } catch (e) {
    console.error('[API Check] CoinGecko failed');
  }

  try {
    const games = await nbaApi.getTeams();
    status.nba = games.length > 0;
  } catch (e) {
    console.error('[API Check] NBA API failed');
  }

  try {
    const news = await newsApi.getSportsNews();
    status.news = news.length > 0;
  } catch (e) {
    console.error('[API Check] News API failed');
  }

  return status;
};

const apiExports = {
  coingecko,
  footballData,
  nbaApi,
  newsApi,
  fetchDashboardData,
  fetchSportsData,
  fetchCryptoMarketData,
  checkApiStatus,
};

export default apiExports;

/**
 * CoinGecko API Integration
 * Free tier: 10-30 calls/minute
 * Docs: https://www.coingecko.com/en/api/documentation
 */

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';

// Cache to reduce API calls
const cache = {
  prices: null,
  pricesTimestamp: 0,
  trending: null,
  trendingTimestamp: 0,
};

const CACHE_DURATION = 60 * 1000; // 1 minute cache

/**
 * Get current prices for top cryptocurrencies
 * @param {string[]} ids - Coin IDs (e.g., ['bitcoin', 'ethereum'])
 * @param {string} currency - Target currency (default: 'usd')
 */
export const getCryptoPrices = async (ids = ['bitcoin', 'ethereum', 'solana', 'cardano', 'polkadot'], currency = 'usd') => {
  const now = Date.now();
  
  if (cache.prices && now - cache.pricesTimestamp < CACHE_DURATION) {
    return cache.prices;
  }

  try {
    const response = await fetch(
      `${COINGECKO_BASE}/simple/price?ids=${ids.join(',')}&vs_currencies=${currency}&include_24hr_change=true&include_market_cap=true`
    );
    
    if (!response.ok) throw new Error('CoinGecko API error');
    
    const data = await response.json();
    cache.prices = data;
    cache.pricesTimestamp = now;
    
    return data;
  } catch (error) {
    console.error('[CoinGecko] Error fetching prices:', error);
    return null;
  }
};

/**
 * Get trending coins (top 7 searched)
 */
export const getTrendingCoins = async () => {
  const now = Date.now();
  
  if (cache.trending && now - cache.trendingTimestamp < CACHE_DURATION * 5) {
    return cache.trending;
  }

  try {
    const response = await fetch(`${COINGECKO_BASE}/search/trending`);
    
    if (!response.ok) throw new Error('CoinGecko API error');
    
    const data = await response.json();
    cache.trending = data.coins?.map(c => c.item) || [];
    cache.trendingTimestamp = now;
    
    return cache.trending;
  } catch (error) {
    console.error('[CoinGecko] Error fetching trending:', error);
    return [];
  }
};

/**
 * Get historical price data for charts
 * @param {string} coinId - Coin ID (e.g., 'bitcoin')
 * @param {number} days - Number of days (1, 7, 30, 90, 365)
 */
export const getCoinHistory = async (coinId, days = 7) => {
  try {
    const response = await fetch(
      `${COINGECKO_BASE}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
    );
    
    if (!response.ok) throw new Error('CoinGecko API error');
    
    const data = await response.json();
    return {
      prices: data.prices?.map(([timestamp, price]) => ({ timestamp, price })) || [],
      marketCaps: data.market_caps?.map(([timestamp, cap]) => ({ timestamp, cap })) || [],
    };
  } catch (error) {
    console.error('[CoinGecko] Error fetching history:', error);
    return { prices: [], marketCaps: [] };
  }
};

/**
 * Get coin details
 * @param {string} coinId - Coin ID
 */
export const getCoinDetails = async (coinId) => {
  try {
    const response = await fetch(
      `${COINGECKO_BASE}/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`
    );
    
    if (!response.ok) throw new Error('CoinGecko API error');
    
    return await response.json();
  } catch (error) {
    console.error('[CoinGecko] Error fetching coin details:', error);
    return null;
  }
};

/**
 * Format crypto data for prediction markets
 */
export const formatForPredictionMarket = (priceData) => {
  if (!priceData) return [];
  
  return Object.entries(priceData).map(([id, data]) => ({
    id,
    name: id.charAt(0).toUpperCase() + id.slice(1),
    price: data.usd,
    change24h: data.usd_24h_change,
    marketCap: data.usd_market_cap,
    priceFormatted: `$${data.usd?.toLocaleString()}`,
    changeFormatted: `${data.usd_24h_change?.toFixed(2)}%`,
    isUp: data.usd_24h_change > 0,
  }));
};

export default {
  getCryptoPrices,
  getTrendingCoins,
  getCoinHistory,
  getCoinDetails,
  formatForPredictionMarket,
};

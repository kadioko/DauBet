/**
 * News API Integration
 * Free tier: 100 requests/day
 * Docs: https://newsapi.org/docs
 * 
 * Alternative free options:
 * - GNews API: 100 req/day
 * - CurrentsAPI: 600 req/day
 */

const NEWS_API_BASE = 'https://newsapi.org/v2';
const API_KEY = process.env.REACT_APP_NEWS_API_KEY || '';

// Fallback to GNews if NewsAPI key not available
const GNEWS_API_BASE = 'https://gnews.io/api/v4';
const GNEWS_KEY = process.env.REACT_APP_GNEWS_API_KEY || '';

// Cache
const cache = {
  sports: null,
  sportsTimestamp: 0,
  crypto: null,
  cryptoTimestamp: 0,
  business: null,
  businessTimestamp: 0,
};

const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

/**
 * Fetch news from NewsAPI
 */
const fetchFromNewsAPI = async (query, category = null) => {
  if (!API_KEY) return null;

  try {
    const url = category
      ? `${NEWS_API_BASE}/top-headlines?category=${category}&language=en&pageSize=10&apiKey=${API_KEY}`
      : `${NEWS_API_BASE}/everything?q=${encodeURIComponent(query)}&language=en&pageSize=10&sortBy=publishedAt&apiKey=${API_KEY}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('NewsAPI error');

    const data = await response.json();
    return data.articles?.map(article => ({
      title: article.title,
      description: article.description,
      source: article.source.name,
      url: article.url,
      image: article.urlToImage,
      publishedAt: article.publishedAt,
    })) || [];
  } catch (error) {
    console.error('[NewsAPI] Error:', error);
    return null;
  }
};

/**
 * Fetch news from GNews (fallback)
 */
const fetchFromGNews = async (query, topic = null) => {
  if (!GNEWS_KEY) return null;

  try {
    const url = topic
      ? `${GNEWS_API_BASE}/top-headlines?topic=${topic}&lang=en&max=10&apikey=${GNEWS_KEY}`
      : `${GNEWS_API_BASE}/search?q=${encodeURIComponent(query)}&lang=en&max=10&apikey=${GNEWS_KEY}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('GNews error');

    const data = await response.json();
    return data.articles?.map(article => ({
      title: article.title,
      description: article.description,
      source: article.source.name,
      url: article.url,
      image: article.image,
      publishedAt: article.publishedAt,
    })) || [];
  } catch (error) {
    console.error('[GNews] Error:', error);
    return null;
  }
};

/**
 * Get sports news
 */
export const getSportsNews = async () => {
  const now = Date.now();

  if (cache.sports && now - cache.sportsTimestamp < CACHE_DURATION) {
    return cache.sports;
  }

  let news = await fetchFromNewsAPI(null, 'sports');
  if (!news) {
    news = await fetchFromGNews(null, 'sports');
  }

  if (news) {
    cache.sports = news;
    cache.sportsTimestamp = now;
  }

  return news || getMockSportsNews();
};

/**
 * Get crypto/blockchain news
 */
export const getCryptoNews = async () => {
  const now = Date.now();

  if (cache.crypto && now - cache.cryptoTimestamp < CACHE_DURATION) {
    return cache.crypto;
  }

  let news = await fetchFromNewsAPI('cryptocurrency OR bitcoin OR ethereum');
  if (!news) {
    news = await fetchFromGNews('cryptocurrency bitcoin ethereum');
  }

  if (news) {
    cache.crypto = news;
    cache.cryptoTimestamp = now;
  }

  return news || getMockCryptoNews();
};

/**
 * Get business/finance news for prediction markets
 */
export const getBusinessNews = async () => {
  const now = Date.now();

  if (cache.business && now - cache.businessTimestamp < CACHE_DURATION) {
    return cache.business;
  }

  let news = await fetchFromNewsAPI(null, 'business');
  if (!news) {
    news = await fetchFromGNews(null, 'business');
  }

  if (news) {
    cache.business = news;
    cache.businessTimestamp = now;
  }

  return news || getMockBusinessNews();
};

/**
 * Search news by query
 */
export const searchNews = async (query) => {
  let news = await fetchFromNewsAPI(query);
  if (!news) {
    news = await fetchFromGNews(query);
  }
  return news || [];
};

// Mock data fallbacks
const getMockSportsNews = () => [
  {
    title: 'Premier League Weekend Preview',
    description: 'Top matches to watch this weekend in the Premier League.',
    source: 'Sports Daily',
    url: '#',
    image: null,
    publishedAt: new Date().toISOString(),
  },
  {
    title: 'NBA Playoff Race Heats Up',
    description: 'Western Conference teams battle for final playoff spots.',
    source: 'Basketball News',
    url: '#',
    image: null,
    publishedAt: new Date().toISOString(),
  },
];

const getMockCryptoNews = () => [
  {
    title: 'Bitcoin Holds Above Key Support Level',
    description: 'Analysts remain bullish as BTC maintains critical price levels.',
    source: 'Crypto Daily',
    url: '#',
    image: null,
    publishedAt: new Date().toISOString(),
  },
  {
    title: 'Ethereum Network Upgrade Approaches',
    description: 'Upcoming upgrade expected to improve scalability.',
    source: 'Blockchain Today',
    url: '#',
    image: null,
    publishedAt: new Date().toISOString(),
  },
];

const getMockBusinessNews = () => [
  {
    title: 'Markets React to Economic Data',
    description: 'Stock markets show mixed response to latest reports.',
    source: 'Finance Weekly',
    url: '#',
    image: null,
    publishedAt: new Date().toISOString(),
  },
];

const newsApiExports = {
  getSportsNews,
  getCryptoNews,
  getBusinessNews,
  searchNews,
};

export default newsApiExports;

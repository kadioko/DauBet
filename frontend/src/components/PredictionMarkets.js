import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ethers } from 'ethers';
import './PredictionMarkets.css';
import MarketCard from './MarketCard';
import CreateMarket from './CreateMarket';
import MarketAnalytics from './MarketAnalytics';

const PredictionMarkets = ({ signer, account, contractAddresses }) => {
  const { t } = useLanguage();
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showCreateMarket, setShowCreateMarket] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [userStats, setUserStats] = useState(null);

  const categories = [
    { id: 'all', name: t('allMarkets'), icon: '🌍' },
    { id: 0, name: t('sports'), icon: '⚽' },
    { id: 1, name: t('politics'), icon: '🏛️' },
    { id: 2, name: t('crypto'), icon: '₿' },
    { id: 3, name: t('entertainment'), icon: '🎬' },
    { id: 4, name: t('weather'), icon: '🌤️' },
    { id: 5, name: t('economics'), icon: '📈' },
    { id: 6, name: t('technology'), icon: '🔬' }
  ];

  const PREDICTION_MARKETS_ABI = [
    "function markets(uint256) view returns (tuple(uint256 id, string title, string description, uint8 category, uint8 outcomeType, string[] outcomes, uint256[] totalBets, uint256 totalVolume, uint256 createdAt, uint256 closingTime, uint256 resolutionTime, uint8 status, uint256 resolvedOutcome, address creator, address resolver, bool feesDistributed, string imageUrl, string[] tags))",
    "function marketCounter() view returns (uint256)",
    "function getMarketOdds(uint256) view returns (uint256[])",
    "function getUserPositions(address, uint256) view returns (tuple(uint256 marketId, uint256 outcome, uint256 amount, uint256 shares, uint256 timestamp, bool claimed)[])",
    "function userStats(address) view returns (tuple(uint256 totalBets, uint256 totalVolume, uint256 winCount, uint256 lossCount, uint256 totalEarnings, uint256 totalFees))",
    "function createMarket(string, string, uint8, string[], uint256, uint256, address, string, string[])",
    "function placeBet(uint256, uint256, uint256)",
    "function claimWinnings(uint256)",
    "function getMarketsByCategory(uint8) view returns (uint256[])"
  ];

  useEffect(() => {
    if (signer && contractAddresses?.PREDICTION_MARKETS_ADDRESS) {
      loadMarkets();
      loadUserStats();
    }
  }, [signer, contractAddresses, selectedCategory]);

  const loadMarkets = async () => {
    try {
      setLoading(true);
      const contract = new ethers.Contract(
        contractAddresses.PREDICTION_MARKETS_ADDRESS,
        PREDICTION_MARKETS_ABI,
        signer
      );

      let marketIds = [];
      
      if (selectedCategory === 'all') {
        const marketCounter = await contract.marketCounter();
        marketIds = Array.from({ length: Number(marketCounter) }, (_, i) => i + 1);
      } else {
        marketIds = await contract.getMarketsByCategory(selectedCategory);
      }

      const marketsData = await Promise.all(
        marketIds.map(async (id) => {
          try {
            const market = await contract.markets(id);
            const odds = await contract.getMarketOdds(id);
            
            return {
              id: market.id.toString(),
              title: market.title,
              description: market.description,
              category: market.category,
              outcomes: market.outcomes,
              totalBets: market.totalBets,
              totalVolume: ethers.formatEther(market.totalVolume),
              closingTime: new Date(Number(market.closingTime) * 1000),
              status: market.status,
              odds: odds.map(odd => ethers.formatEther(odd)),
              imageUrl: market.imageUrl,
              tags: market.tags
            };
          } catch (error) {
            console.error(`Error loading market ${id}:`, error);
            return null;
          }
        })
      );

      setMarkets(marketsData.filter(market => market !== null));
    } catch (error) {
      console.error('Error loading markets:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async () => {
    if (!account) return;

    try {
      const contract = new ethers.Contract(
        contractAddresses.PREDICTION_MARKETS_ADDRESS,
        PREDICTION_MARKETS_ABI,
        signer
      );

      const stats = await contract.userStats(account);
      setUserStats({
        totalBets: stats.totalBets.toString(),
        totalVolume: ethers.formatEther(stats.totalVolume),
        winCount: stats.winCount.toString(),
        lossCount: stats.lossCount.toString(),
        totalEarnings: ethers.formatEther(stats.totalEarnings),
        winRate: stats.totalBets > 0 ? (Number(stats.winCount) / Number(stats.totalBets) * 100).toFixed(1) : '0'
      });
    } catch (error) {
      console.error('Error loading user stats:', error);
    }
  };

  const handleMarketCreated = () => {
    setShowCreateMarket(false);
    loadMarkets();
  };

  const filteredMarkets = markets.filter(market => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return market.status === 0;
    if (activeTab === 'resolved') return market.status === 2;
    if (activeTab === 'my-bets') {
      // This would require additional data fetching for user positions
      return true;
    }
    return true;
  });

  return (
    <div className="prediction-markets">
      <div className="prediction-header">
        <div className="header-content">
          <h2>🔮 {t('predictionMarkets')}</h2>
          <p className="subtitle">{t('predictionMarketsSubtitle') || 'Bet on real-world events and earn rewards'}</p>
          
          {userStats && (
            <div className="user-stats-summary">
              <div className="stat-item">
                <span className="stat-value">{userStats.totalBets}</span>
                <span className="stat-label">{t('totalBets')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{userStats.winRate}%</span>
                <span className="stat-label">{t('winRate')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{parseFloat(userStats.totalEarnings).toFixed(2)} TZS</span>
                <span className="stat-label">{t('totalEarnings')}</span>
              </div>
            </div>
          )}
          
          <button 
            className="create-market-btn"
            onClick={() => setShowCreateMarket(true)}
          >
            {t('createMarket')}
          </button>
        </div>
      </div>

      <div className="markets-navigation">
        <div className="category-tabs">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>

        <div className="filter-tabs">
          <button 
            className={`filter-tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            {t('allMarkets')}
          </button>
          <button 
            className={`filter-tab ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
          >
            {t('activeMarkets')}
          </button>
          <button 
            className={`filter-tab ${activeTab === 'resolved' ? 'active' : ''}`}
            onClick={() => setActiveTab('resolved')}
          >
            {t('resolvedMarkets')}
          </button>
          <button 
            className={`filter-tab ${activeTab === 'my-bets' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-bets')}
          >
            {t('myBets')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('loadingMarkets')}</p>
        </div>
      ) : (
        <div className="markets-grid">
          {filteredMarkets.length > 0 ? (
            filteredMarkets.map(market => (
              <MarketCard 
                key={market.id}
                market={market}
                signer={signer}
                contractAddress={contractAddresses.PREDICTION_MARKETS_ADDRESS}
                onUpdate={loadMarkets}
              />
            ))
          ) : (
            <div className="no-markets">
              <div className="no-markets-icon">🎯</div>
              <h3>{t('noMarketsFound')}</h3>
              <p>{t('noMarketsDescription')}</p>
              <button 
                className="create-first-market-btn"
                onClick={() => setShowCreateMarket(true)}
              >
                {t('createFirstMarket')}
              </button>
            </div>
          )}
        </div>
      )}

      {showCreateMarket && (
        <CreateMarket
          signer={signer}
          contractAddress={contractAddresses.PREDICTION_MARKETS_ADDRESS}
          onClose={() => setShowCreateMarket(false)}
          onMarketCreated={handleMarketCreated}
        />
      )}

      <MarketAnalytics markets={markets} />
    </div>
  );
};

export default PredictionMarkets;

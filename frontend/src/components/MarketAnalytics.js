import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './MarketAnalytics.css';

const MarketAnalytics = ({ markets }) => {
  const { t } = useLanguage();
  const [analytics, setAnalytics] = useState({});
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  useEffect(() => {
    calculateAnalytics();
  }, [markets]);

  const calculateAnalytics = () => {
    if (!markets || markets.length === 0) {
      setAnalytics({});
      return;
    }

    const now = new Date();
    const timeframes = {
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000
    };

    const cutoff = new Date(now - timeframes[selectedTimeframe]);

    // Filter markets by timeframe
    const recentMarkets = markets.filter(market => {
      const createdAt = new Date(market.createdAt || now);
      return createdAt >= cutoff;
    });

    // Calculate metrics
    const totalMarkets = markets.length;
    const activeMarkets = markets.filter(m => m.status === 0).length;
    const resolvedMarkets = markets.filter(m => m.status === 2).length;
    const totalVolume = markets.reduce((sum, m) => sum + parseFloat(m.totalVolume || 0), 0);
    
    // Category distribution
    const categoryDistribution = {};
    const categoryNames = {
      0: 'sports',
      1: 'politics', 
      2: 'crypto',
      3: 'entertainment',
      4: 'weather',
      5: 'economics',
      6: 'technology'
    };

    markets.forEach(market => {
      const category = categoryNames[market.category] || 'unknown';
      categoryDistribution[category] = (categoryDistribution[category] || 0) + 1;
    });

    // Top markets by volume
    const topMarkets = markets
      .sort((a, b) => parseFloat(b.totalVolume || 0) - parseFloat(a.totalVolume || 0))
      .slice(0, 5);

    // Volume over time (simplified)
    const volumeOverTime = calculateVolumeOverTime(recentMarkets);

    // Market resolution rate
    const resolutionRate = totalMarkets > 0 ? (resolvedMarkets / totalMarkets * 100) : 0;

    // Average market volume
    const avgVolume = totalMarkets > 0 ? totalVolume / totalMarkets : 0;

    setAnalytics({
      totalMarkets,
      activeMarkets,
      resolvedMarkets,
      totalVolume,
      categoryDistribution,
      topMarkets,
      volumeOverTime,
      resolutionRate,
      avgVolume,
      recentMarkets: recentMarkets.length
    });
  };

  const calculateVolumeOverTime = (markets) => {
    const days = 7;
    const data = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      const dayVolume = markets
        .filter(market => {
          const createdAt = new Date(market.createdAt || now);
          return createdAt >= dayStart && createdAt <= dayEnd;
        })
        .reduce((sum, market) => sum + parseFloat(market.totalVolume || 0), 0);

      data.push({
        date: dayStart.toLocaleDateString(),
        volume: dayVolume
      });
    }

    return data;
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toFixed(2);
  };

  const formatPercentage = (num) => {
    return num.toFixed(1) + '%';
  };

  if (!markets || markets.length === 0) {
    return (
      <div className="market-analytics">
        <div className="analytics-header">
          <h3>{t('marketAnalytics')}</h3>
          <p className="no-data-message">{t('noAnalyticsData')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="market-analytics">
      <div className="analytics-header">
        <h3>{t('marketAnalytics')}</h3>
        <div className="timeframe-selector">
          {['24h', '7d', '30d'].map(timeframe => (
            <button
              key={timeframe}
              className={`timeframe-btn ${selectedTimeframe === timeframe ? 'active' : ''}`}
              onClick={() => setSelectedTimeframe(timeframe)}
            >
              {timeframe}
            </button>
          ))}
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card metric-card">
          <div className="metric-header">
            <span className="metric-icon">📊</span>
            <span className="metric-title">{t('totalMarkets')}</span>
          </div>
          <div className="metric-value">{analytics.totalMarkets}</div>
          <div className="metric-subtitle">
            {analytics.recentMarkets} {t('recentlyCreated')}
          </div>
        </div>

        <div className="analytics-card metric-card">
          <div className="metric-header">
            <span className="metric-icon">🔥</span>
            <span className="metric-title">{t('activeMarkets')}</span>
          </div>
          <div className="metric-value">{analytics.activeMarkets}</div>
          <div className="metric-subtitle">
            {formatPercentage((analytics.activeMarkets / analytics.totalMarkets) * 100)} {t('ofTotal')}
          </div>
        </div>

        <div className="analytics-card metric-card">
          <div className="metric-header">
            <span className="metric-icon">💰</span>
            <span className="metric-title">{t('totalVolume')}</span>
          </div>
          <div className="metric-value">{formatNumber(analytics.totalVolume)} TZS</div>
          <div className="metric-subtitle">
            {formatNumber(analytics.avgVolume)} TZS {t('avgPerMarket')}
          </div>
        </div>

        <div className="analytics-card metric-card">
          <div className="metric-header">
            <span className="metric-icon">✅</span>
            <span className="metric-title">{t('resolutionRate')}</span>
          </div>
          <div className="metric-value">{formatPercentage(analytics.resolutionRate)}</div>
          <div className="metric-subtitle">
            {analytics.resolvedMarkets} {t('marketsResolved')}
          </div>
        </div>
      </div>

      <div className="analytics-sections">
        <div className="analytics-card chart-card">
          <h4>{t('volumeOverTime')}</h4>
          <div className="simple-chart">
            {analytics.volumeOverTime?.map((data, index) => (
              <div key={index} className="chart-bar">
                <div 
                  className="bar-fill"
                  style={{ 
                    height: `${(data.volume / Math.max(...analytics.volumeOverTime.map(d => d.volume)) * 100) || 0}%` 
                  }}
                ></div>
                <span className="bar-label">{data.date.split('/')[1]}/{data.date.split('/')[0]}</span>
                <span className="bar-value">{formatNumber(data.volume)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card distribution-card">
          <h4>{t('categoryDistribution')}</h4>
          <div className="category-distribution">
            {Object.entries(analytics.categoryDistribution || {}).map(([category, count]) => {
              const percentage = (count / analytics.totalMarkets) * 100;
              const categoryIcons = {
                sports: '⚽',
                politics: '🏛️',
                crypto: '₿',
                entertainment: '🎬',
                weather: '🌤️',
                economics: '📈',
                technology: '🔬'
              };

              return (
                <div key={category} className="category-item">
                  <div className="category-info">
                    <span className="category-icon">{categoryIcons[category]}</span>
                    <span className="category-name">{t(category)}</span>
                    <span className="category-count">{count}</span>
                  </div>
                  <div className="category-bar">
                    <div 
                      className="category-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="category-percentage">{formatPercentage(percentage)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="analytics-card top-markets-card">
          <h4>{t('topMarketsByVolume')}</h4>
          <div className="top-markets-list">
            {analytics.topMarkets?.map((market, index) => (
              <div key={market.id} className="top-market-item">
                <div className="market-rank">#{index + 1}</div>
                <div className="market-info">
                  <div className="market-title">{market.title}</div>
                  <div className="market-category">
                    {t('categoryName' + market.category)}
                  </div>
                </div>
                <div className="market-volume">
                  {formatNumber(parseFloat(market.totalVolume))} TZS
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h4>{t('keyInsights')}</h4>
        <div className="insights-grid">
          {analytics.totalVolume > 10000 && (
            <div className="insight-item positive">
              <span className="insight-icon">📈</span>
              <span className="insight-text">{t('highVolumeInsight')}</span>
            </div>
          )}
          {analytics.resolutionRate > 80 && (
            <div className="insight-item positive">
              <span className="insight-icon">✨</span>
              <span className="insight-text">{t('highResolutionInsight')}</span>
            </div>
          )}
          {analytics.activeMarkets > analytics.totalMarkets * 0.7 && (
            <div className="insight-item positive">
              <span className="insight-icon">🚀</span>
              <span className="insight-text">{t('highActivityInsight')}</span>
            </div>
          )}
          {analytics.recentMarkets > analytics.totalMarkets * 0.3 && (
            <div className="insight-item positive">
              <span className="insight-icon">🌟</span>
              <span className="insight-text">{t('growthInsight')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarketAnalytics;

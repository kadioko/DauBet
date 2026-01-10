import React, { useState, useEffect } from 'react';
import './StatsDisplay.css';

const StatsDisplay = ({ account }) => {
  const [stats, setStats] = useState({
    totalPlayers: 12847,
    totalVolume: 2456789,
    activeGames: 1243,
    jackpot: 125847
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        totalPlayers: prev.totalPlayers + Math.floor(Math.random() * 3),
        totalVolume: prev.totalVolume + Math.floor(Math.random() * 500),
        activeGames: prev.activeGames + Math.floor(Math.random() * 5) - 2,
        jackpot: prev.jackpot + Math.random() * 15
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(2) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toFixed(0);
  };

  return (
    <div className="stats-display" role="region" aria-label="Platform statistics">
      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">👥</div>
        <div className="stat-content">
          <span className="stat-value">{formatNumber(stats.totalPlayers)}</span>
          <span className="stat-label">Total Players</span>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">💰</div>
        <div className="stat-content">
          <span className="stat-value">{formatNumber(stats.totalVolume)} TZS</span>
          <span className="stat-label">Total Volume</span>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon" aria-hidden="true">🎮</div>
        <div className="stat-content">
          <span className="stat-value">{formatNumber(stats.activeGames)}</span>
          <span className="stat-label">Active Games</span>
        </div>
      </div>
      
      <div className="stat-card jackpot-card">
        <div className="stat-icon jackpot-icon" aria-hidden="true">🏆</div>
        <div className="stat-content">
          <span className="stat-value jackpot-value">{formatNumber(stats.jackpot)} TZS</span>
          <span className="stat-label">Current Jackpot</span>
        </div>
      </div>
    </div>
  );
};

export default StatsDisplay;

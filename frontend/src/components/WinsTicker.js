import React, { useState, useEffect } from 'react';
import './WinsTicker.css';

const WinsTicker = () => {
  const [wins, setWins] = useState([]);

  useEffect(() => {
    const mockWins = [
      { id: 1, game: 'Slots', player: '0x7a2...814F', amount: 1250, time: '2m ago' },
      { id: 2, game: 'Roulette', player: '0x4A6...319F', amount: 850, time: '5m ago' },
      { id: 3, game: 'Blackjack', player: '0x322...6c44', amount: 420, time: '8m ago' },
      { id: 4, game: 'Dice', player: '0x9B1...2aF3', amount: 2100, time: '12m ago' },
      { id: 5, game: 'Coin Flip', player: '0x5C8...7eD2', amount: 560, time: '15m ago' },
      { id: 6, game: 'Sports', player: '0x1D4...9bA1', amount: 3200, time: '18m ago' },
    ];
    setWins(mockWins);

    const interval = setInterval(() => {
      const games = ['Slots', 'Roulette', 'Blackjack', 'Dice', 'Coin Flip', 'Sports', 'Baccarat'];
      const newWin = {
        id: Date.now(),
        game: games[Math.floor(Math.random() * games.length)],
        player: `0x${Math.random().toString(16).substr(2, 3)}...${Math.random().toString(16).substr(2, 4)}`,
        amount: Math.floor(Math.random() * 5000) + 100,
        time: 'Just now'
      };
      setWins(prev => [newWin, ...prev.slice(0, 9)]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const getGameIcon = (game) => {
    const icons = {
      'Slots': '🎰',
      'Roulette': '🎡',
      'Blackjack': '🃏',
      'Dice': '🎲',
      'Coin Flip': '🪙',
      'Sports': '⚽',
      'Baccarat': '🂡'
    };
    return icons[game] || '🎮';
  };

  return (
    <div className="wins-ticker" aria-label="Recent wins ticker">
      <div className="ticker-label-left">
        <span className="live-dot" aria-hidden="true"></span>
        <span>LIVE WINS</span>
      </div>
      <div className="ticker-track">
        <div className="ticker-content">
          {[...wins, ...wins].map((win, index) => (
            <div key={`${win.id}-${index}`} className="ticker-item">
              <span className="ticker-icon" aria-hidden="true">{getGameIcon(win.game)}</span>
              <span className="ticker-player">{win.player}</span>
              <span className="ticker-text">won</span>
              <span className="ticker-amount">{win.amount.toLocaleString()} TZS</span>
              <span className="ticker-game">on {win.game}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WinsTicker;

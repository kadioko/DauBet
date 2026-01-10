import React, { useState } from 'react';
import './ModernCasino.css';
import { useLanguage } from '../contexts/LanguageContext';

function ModernCasino({ 
  playCasino, 
  isApproving, 
  loading, 
  addresses 
}) {
  const { t } = useLanguage();
  const [diceGuess, setDiceGuess] = useState(1);
  const [diceAmount, setDiceAmount] = useState(10);
  const [flipSide, setFlipSide] = useState(0);
  const [flipAmount, setFlipAmount] = useState(10);
  const [rouletteBetType, setRouletteBetType] = useState(0);
  const [rouletteNum, setRouletteNum] = useState(0);
  const [rouletteAmount, setRouletteAmount] = useState(10);
  const [baccaratBetType, setBaccaratBetType] = useState(0);
  const [baccaratAmount, setBaccaratAmount] = useState(10);
  const [blackjackAmount, setBlackjackAmount] = useState(10);
  const [slotsAmount, setSlotsAmount] = useState(10);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const games = [
    {
      id: 'dice',
      name: t('diceRoll'),
      description: t('diceDescription'),
      category: 'dice',
      icon: '🎲',
      popular: true,
      payout: '5x',
      minBet: '1 TZS',
      address: addresses.DICE_ADDRESS
    },
    {
      id: 'coinflip',
      name: t('coinFlip'),
      description: t('coinDescription'),
      category: 'dice',
      icon: '🪙',
      hot: true,
      payout: '1.98x',
      minBet: '1 TZS',
      address: addresses.FLIP_ADDRESS
    },
    {
      id: 'roulette',
      name: t('roulette'),
      description: t('rouletteDescription'),
      category: 'wheel',
      icon: '🎡',
      payout: '36x',
      minBet: '1 TZS',
      address: addresses.ROULETTE_ADDRESS
    },
    {
      id: 'baccarat',
      name: t('baccarat'),
      description: t('baccaratDescription'),
      category: 'cards',
      icon: '🃏',
      popular: true,
      payout: '1.95x',
      minBet: '1 TZS',
      address: addresses.BACCARAT_ADDRESS
    },
    {
      id: 'blackjack',
      name: t('blackjack'),
      description: t('blackjackDescription'),
      category: 'cards',
      icon: '🂡',
      payout: '2.5x',
      minBet: '1 TZS',
      address: addresses.BLACKJACK_ADDRESS
    },
    {
      id: 'slots',
      name: t('slots'),
      description: t('slotsDescription'),
      category: 'slots',
      icon: '🎰',
      hot: true,
      popular: true,
      payout: '100x',
      minBet: '1 TZS',
      address: addresses.SLOTS_ADDRESS
    }
  ];

  const categories = [
    { id: 'all', name: 'All Games', icon: '🎮' },
    { id: 'dice', name: 'Dice Games', icon: '🎲' },
    { id: 'cards', name: 'Card Games', icon: '🃏' },
    { id: 'wheel', name: 'Wheel Games', icon: '🎡' },
    { id: 'slots', name: 'Slots', icon: '🎰' }
  ];

  const filteredGames = selectedCategory === 'all' 
    ? games 
    : games.filter(g => g.category === selectedCategory);

  const renderGameCard = (game) => {
    switch(game.id) {
      case 'dice':
        return (
          <div key={game.id} className="modern-game-card">
            <div className="game-header">
              <span className="game-icon">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Max Payout</span>
                <span className="stat-value">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Choose Number (1-6)</label>
                <input 
                  type="number" 
                  value={diceGuess} 
                  onChange={e => setDiceGuess(Math.max(1, Math.min(6, e.target.value)))}
                  min="1" 
                  max="6"
                  placeholder="1-6"
                />
              </div>
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <input 
                  type="number" 
                  value={diceAmount} 
                  onChange={e => setDiceAmount(e.target.value)}
                  placeholder="Amount"
                  min="1"
                />
              </div>
            </div>
            <button 
              className="play-btn primary"
              onClick={() => playCasino(game.address, "bet", [diceGuess, diceAmount], "dice")}
              disabled={isApproving || loading}
            >
              {loading ? '🔄 Rolling...' : '🎲 Roll Dice'}
            </button>
          </div>
        );

      case 'coinflip':
        return (
          <div key={game.id} className="modern-game-card">
            <div className="game-header">
              <span className="game-icon">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Max Payout</span>
                <span className="stat-value">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Choose Side</label>
                <div className="coin-selector">
                  <button 
                    className={`coin-btn ${flipSide === 0 ? 'selected' : ''}`}
                    onClick={() => setFlipSide(0)}
                  >
                    👑 Heads
                  </button>
                  <button 
                    className={`coin-btn ${flipSide === 1 ? 'selected' : ''}`}
                    onClick={() => setFlipSide(1)}
                  >
                    🦅 Tails
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <input 
                  type="number" 
                  value={flipAmount} 
                  onChange={e => setFlipAmount(e.target.value)}
                  placeholder="Amount"
                  min="1"
                />
              </div>
            </div>
            <button 
              className="play-btn primary"
              onClick={() => playCasino(game.address, "bet", [flipSide, flipAmount], "flip")}
              disabled={isApproving || loading}
            >
              {loading ? '🔄 Flipping...' : '🪙 Flip Coin'}
            </button>
          </div>
        );

      case 'roulette':
        return (
          <div key={game.id} className="modern-game-card">
            <div className="game-header">
              <span className="game-icon">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Max Payout</span>
                <span className="stat-value">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Bet Type</label>
                <select value={rouletteBetType} onChange={e => setRouletteBetType(e.target.value)}>
                  <option value={0}>🔴 Red</option>
                  <option value={1}>⚫ Black</option>
                  <option value={2}>🎯 Number (0-37)</option>
                </select>
              </div>
              {rouletteBetType === '2' && (
                <div className="input-group">
                  <label>Number (0-37)</label>
                  <input 
                    type="number" 
                    value={rouletteNum} 
                    onChange={e => setRouletteNum(Math.max(0, Math.min(37, e.target.value)))}
                    min="0" 
                    max="37"
                    placeholder="0-37"
                  />
                </div>
              )}
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <input 
                  type="number" 
                  value={rouletteAmount} 
                  onChange={e => setRouletteAmount(e.target.value)}
                  placeholder="Amount"
                  min="1"
                />
              </div>
            </div>
            <button 
              className="play-btn primary"
              onClick={() => playCasino(game.address, "bet", [rouletteBetType, rouletteNum, rouletteAmount], "roulette")}
              disabled={isApproving || loading}
            >
              {loading ? '🔄 Spinning...' : '🎡 Spin Wheel'}
            </button>
          </div>
        );

      case 'baccarat':
        return (
          <div key={game.id} className="modern-game-card">
            <div className="game-header">
              <span className="game-icon">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Max Payout</span>
                <span className="stat-value">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Bet On</label>
                <div className="baccarat-selector">
                  <button 
                    className={`baccarat-btn ${baccaratBetType === '0' ? 'selected' : ''}`}
                    onClick={() => setBaccaratBetType(0)}
                  >
                    👤 Player
                  </button>
                  <button 
                    className={`baccarat-btn ${baccaratBetType === '1' ? 'selected' : ''}`}
                    onClick={() => setBaccaratBetType(1)}
                  >
                    🏦 Banker
                  </button>
                  <button 
                    className={`baccarat-btn ${baccaratBetType === '2' ? 'selected' : ''}`}
                    onClick={() => setBaccaratBetType(2)}
                  >
                    🤝 Tie
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <input 
                  type="number" 
                  value={baccaratAmount} 
                  onChange={e => setBaccaratAmount(e.target.value)}
                  placeholder="Amount"
                  min="1"
                />
              </div>
            </div>
            <button 
              className="play-btn primary"
              onClick={() => playCasino(game.address, "bet", [baccaratBetType, baccaratAmount], "baccarat")}
              disabled={isApproving || loading}
            >
              {loading ? '🔄 Dealing...' : '🃏 Deal Cards'}
            </button>
          </div>
        );

      case 'blackjack':
        return (
          <div key={game.id} className="modern-game-card">
            <div className="game-header">
              <span className="game-icon">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Max Payout</span>
                <span className="stat-value">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <input 
                  type="number" 
                  value={blackjackAmount} 
                  onChange={e => setBlackjackAmount(e.target.value)}
                  placeholder="Amount"
                  min="1"
                />
              </div>
            </div>
            <div className="blackjack-controls">
              <button 
                className="play-btn primary"
                onClick={() => playCasino(game.address, "startGame", [blackjackAmount], "blackjack")}
                disabled={isApproving || loading}
              >
                {loading ? '🔄 Starting...' : '🎴 New Game'}
              </button>
              <div className="action-buttons">
                <button 
                  className="play-btn secondary"
                  onClick={() => playCasino(game.address, "hit", [], "blackjack")}
                  disabled={isApproving || loading}
                >
                  👊 Hit
                </button>
                <button 
                  className="play-btn secondary"
                  onClick={() => playCasino(game.address, "stand", [], "blackjack")}
                  disabled={isApproving || loading}
                >
                  ✋ Stand
                </button>
              </div>
            </div>
          </div>
        );

      case 'slots':
        return (
          <div key={game.id} className="modern-game-card featured">
            <div className="game-header">
              <span className="game-icon large">{game.icon}</span>
              {game.popular && <span className="badge popular">🔥 Popular</span>}
              {game.hot && <span className="badge hot">⚡ Hot</span>}
            </div>
            <h3>{game.name}</h3>
            <p className="game-desc">{game.description}</p>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-label">Jackpot</span>
                <span className="stat-value jackpot">{game.payout}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Min Bet</span>
                <span className="stat-value">{game.minBet}</span>
              </div>
            </div>
            <div className="game-inputs">
              <div className="input-group">
                <label>Bet Amount (TZS)</label>
                <div className="amount-selector">
                  <button onClick={() => setSlotsAmount(Math.max(1, slotsAmount - 10))}>−</button>
                  <input 
                    type="number" 
                    value={slotsAmount} 
                    onChange={e => setSlotsAmount(Math.max(1, e.target.value))}
                    placeholder="Amount"
                    min="1"
                  />
                  <button onClick={() => setSlotsAmount(Number(slotsAmount) + 10)}>+</button>
                </div>
              </div>
            </div>
            <button 
              className="play-btn primary pulse"
              onClick={() => playCasino(game.address, "spin", [slotsAmount], "slots")}
              disabled={isApproving || loading}
            >
              {loading ? '🔄 Spinning...' : '🎰 SPIN TO WIN'}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="modern-casino">
      <div className="casino-header">
        <div className="header-content">
          <h2>🎰 Casino Games</h2>
          <p>Experience the thrill of blockchain gaming</p>
        </div>
        <div className="live-stats">
          <div className="stat-item">
            <span className="stat-icon">🎮</span>
            <div>
              <span className="stat-number">6</span>
              <span className="stat-label">Games</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">🏆</span>
            <div>
              <span className="stat-number">100x</span>
              <span className="stat-label">Max Win</span>
            </div>
          </div>
        </div>
      </div>

      <div className="category-filter">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`filter-btn ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            <span className="filter-icon">{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      <div className="games-showcase">
        {filteredGames.map(game => renderGameCard(game))}
      </div>
    </div>
  );
}

export default ModernCasino;

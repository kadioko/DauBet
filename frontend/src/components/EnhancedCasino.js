import React, { useState, useEffect } from 'react';
import './EnhancedCasino.css';
import { useLanguage } from '../contexts/LanguageContext';

function EnhancedCasino({ 
  playCasino, 
  isApproving, 
  loading, 
  addresses,
  account 
}) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeGame, setActiveGame] = useState(null);
  const [recentWins, setRecentWins] = useState([]);
  const [jackpot, setJackpot] = useState(125847.50);
  // eslint-disable-next-line no-unused-vars
  const [totalGames, setTotalGames] = useState(15234);
  // eslint-disable-next-line no-unused-vars
  const [totalWinners, setTotalWinners] = useState(8912);
  
  // Game states
  const [diceGuess, setDiceGuess] = useState(1);
  const [diceAmount, setDiceAmount] = useState(10);
  const [diceRolling, setDiceRolling] = useState(false);
  const [diceResult, setDiceResult] = useState(null);
  
  const [flipSide, setFlipSide] = useState(0);
  const [flipAmount, setFlipAmount] = useState(10);
  const [flipAnimating, setFlipAnimating] = useState(false);
  const [flipResult, setFlipResult] = useState(null);
  
  const [rouletteBetType, setRouletteBetType] = useState(0);
  const [rouletteNum, setRouletteNum] = useState(0);
  const [rouletteAmount, setRouletteAmount] = useState(10);
  const [rouletteSpinning, setRouletteSpinning] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [rouletteResult, setRouletteResult] = useState(null);
  
  const [baccaratBetType, setBaccaratBetType] = useState(0);
  const [baccaratAmount, setBaccaratAmount] = useState(10);
  
  const [blackjackAmount, setBlackjackAmount] = useState(10);
  
  const [slotsAmount, setSlotsAmount] = useState(10);
  const [slotsSpinning, setSlotsSpinning] = useState(false);
  const [slotsReels, setSlotsReels] = useState(['🍒', '🍒', '🍒']);

  // Jackpot animation
  useEffect(() => {
    const interval = setInterval(() => {
      setJackpot(prev => prev + Math.random() * 10);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Mock recent wins
  useEffect(() => {
    const wins = [
      { game: 'Slots', player: '0x7a2...814F', amount: 1250, time: '2m ago' },
      { game: 'Roulette', player: '0x4A6...319F', amount: 850, time: '5m ago' },
      { game: 'Blackjack', player: '0x322...6c44', amount: 420, time: '8m ago' },
    ];
    setRecentWins(wins);
  }, []);

  const categories = [
    { id: 'all', name: 'All Games', icon: '🎮', count: 6 },
    { id: 'dice', name: 'Dice', icon: '🎲', count: 2 },
    { id: 'cards', name: 'Cards', icon: '🃏', count: 2 },
    { id: 'wheel', name: 'Wheel', icon: '🎡', count: 1 },
    { id: 'slots', name: 'Slots', icon: '🎰', count: 1 }
  ];

  const games = [
    {
      id: 'dice',
      name: t('diceRoll'),
      description: 'Roll the dice and match your number',
      category: 'dice',
      icon: '🎲',
      popular: true,
      payout: '5x',
      minBet: '1 TZS',
      maxBet: '1000 TZS',
      wins24h: 234,
      players24h: 892,
      address: addresses.DICE_ADDRESS
    },
    {
      id: 'coinflip',
      name: t('coinFlip'),
      description: 'Heads or tails? Double or nothing!',
      category: 'dice',
      icon: '🪙',
      hot: true,
      payout: '1.98x',
      minBet: '1 TZS',
      maxBet: '1000 TZS',
      wins24h: 512,
      players24h: 1243,
      address: addresses.FLIP_ADDRESS
    },
    {
      id: 'roulette',
      name: t('roulette'),
      description: 'Spin the wheel of fortune',
      category: 'wheel',
      icon: '🎡',
      payout: '36x',
      minBet: '1 TZS',
      maxBet: '1000 TZS',
      wins24h: 187,
      players24h: 623,
      address: addresses.ROULETTE_ADDRESS
    },
    {
      id: 'baccarat',
      name: t('baccarat'),
      description: 'Classic casino card game',
      category: 'cards',
      icon: '🃏',
      popular: true,
      payout: '1.95x',
      minBet: '1 TZS',
      maxBet: '1000 TZS',
      wins24h: 156,
      players24h: 445,
      address: addresses.BACCARAT_ADDRESS
    },
    {
      id: 'blackjack',
      name: t('blackjack'),
      description: 'Beat the dealer to 21',
      category: 'cards',
      icon: '🂡',
      payout: '2.5x',
      minBet: '1 TZS',
      maxBet: '1000 TZS',
      wins24h: 298,
      players24h: 756,
      address: addresses.BLACKJACK_ADDRESS
    },
    {
      id: 'slots',
      name: t('slots'),
      description: 'Spin for the jackpot!',
      category: 'slots',
      icon: '🎰',
      hot: true,
      popular: true,
      jackpot: true,
      payout: '100x',
      minBet: '1 TZS',
      maxBet: '500 TZS',
      wins24h: 423,
      players24h: 1876,
      address: addresses.SLOTS_ADDRESS
    }
  ];

  const filteredGames = selectedCategory === 'all' 
    ? games 
    : games.filter(g => g.category === selectedCategory);

  const handlePlayGame = async (gameId, contractAddress, functionName, params, gameType) => {
    setActiveGame(gameId);
    
    // Trigger animations
    if (gameId === 'dice') {
      setDiceRolling(true);
      setTimeout(() => {
        setDiceRolling(false);
        setDiceResult(Math.floor(Math.random() * 6) + 1);
      }, 2000);
    } else if (gameId === 'coinflip') {
      setFlipAnimating(true);
      setTimeout(() => {
        setFlipAnimating(false);
        setFlipResult(Math.random() > 0.5 ? 1 : 0);
      }, 1500);
    } else if (gameId === 'roulette') {
      setRouletteSpinning(true);
      setTimeout(() => {
        setRouletteSpinning(false);
        setRouletteResult(Math.floor(Math.random() * 38));
      }, 3000);
    } else if (gameId === 'slots') {
      setSlotsSpinning(true);
      const symbols = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎'];
      const interval = setInterval(() => {
        setSlotsReels([
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)]
        ]);
      }, 100);
      
      setTimeout(() => {
        clearInterval(interval);
        setSlotsSpinning(false);
        const finalReels = [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)]
        ];
        setSlotsReels(finalReels);
      }, 3000);
    }
    
    await playCasino(contractAddress, functionName, params, gameType);
    setActiveGame(null);
  };

  const renderDiceGame = (game) => (
    <div className={`enhanced-game-card ${activeGame === 'dice' ? 'playing' : ''}`}>
      <div className="game-header-enhanced">
        <div className="game-title-section">
          <span className="game-icon-large">{game.icon}</span>
          <div>
            <h3>{game.name}</h3>
            <p className="game-subtitle">{game.description}</p>
          </div>
        </div>
        <div className="game-badges">
          {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
          {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
        </div>
      </div>

      <div className="game-stats-grid">
        <div className="stat-box">
          <span className="stat-icon">💰</span>
          <div>
            <span className="stat-value">{game.payout}</span>
            <span className="stat-label">Max Payout</span>
          </div>
        </div>
        <div className="stat-box">
          <span className="stat-icon">🎯</span>
          <div>
            <span className="stat-value">{game.wins24h}</span>
            <span className="stat-label">Wins Today</span>
          </div>
        </div>
        <div className="stat-box">
          <span className="stat-icon">👥</span>
          <div>
            <span className="stat-value">{game.players24h}</span>
            <span className="stat-label">Players</span>
          </div>
        </div>
      </div>

      <div className="dice-game-area">
        <div className={`dice-display ${diceRolling ? 'rolling' : ''}`}>
          <div className="dice-cube">
            {diceRolling ? '🎲' : (diceResult || diceGuess)}
          </div>
        </div>
        {diceResult && (
          <div className={`result-banner ${diceResult === diceGuess ? 'win' : 'lose'}`}>
            {diceResult === diceGuess ? '🎉 You Won!' : '😔 Try Again'}
          </div>
        )}
      </div>

      <div className="game-controls-enhanced">
        <div className="dice-number-selector">
          {[1, 2, 3, 4, 5, 6].map(num => (
            <button
              key={num}
              className={`dice-num-btn ${diceGuess === num ? 'selected' : ''}`}
              onClick={() => setDiceGuess(num)}
              disabled={diceRolling}
            >
              {num}
            </button>
          ))}
        </div>
        
        <div className="bet-amount-control">
          <label>Bet Amount (TZS)</label>
          <div className="amount-input-group">
            <button onClick={() => setDiceAmount(Math.max(1, diceAmount - 10))} disabled={diceRolling}>−</button>
            <input 
              type="number" 
              value={diceAmount} 
              onChange={e => setDiceAmount(Math.max(1, e.target.value))}
              disabled={diceRolling}
            />
            <button onClick={() => setDiceAmount(diceAmount + 10)} disabled={diceRolling}>+</button>
          </div>
          <div className="quick-bets">
            <button onClick={() => setDiceAmount(10)} disabled={diceRolling}>10</button>
            <button onClick={() => setDiceAmount(50)} disabled={diceRolling}>50</button>
            <button onClick={() => setDiceAmount(100)} disabled={diceRolling}>100</button>
          </div>
        </div>

        <button 
          className="play-button-enhanced primary"
          onClick={() => handlePlayGame('dice', addresses.DICE_ADDRESS, 'bet', [diceGuess, diceAmount], 'dice')}
          disabled={isApproving || loading || diceRolling}
        >
          {diceRolling ? '🎲 Rolling...' : loading ? '⏳ Processing...' : '🎲 Roll Dice'}
        </button>
      </div>
    </div>
  );

  const renderCoinFlipGame = (game) => (
    <div className={`enhanced-game-card ${activeGame === 'coinflip' ? 'playing' : ''}`}>
      <div className="game-header-enhanced">
        <div className="game-title-section">
          <span className="game-icon-large">{game.icon}</span>
          <div>
            <h3>{game.name}</h3>
            <p className="game-subtitle">{game.description}</p>
          </div>
        </div>
        <div className="game-badges">
          {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
          {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
        </div>
      </div>

      <div className="game-stats-grid">
        <div className="stat-box">
          <span className="stat-icon">💰</span>
          <div>
            <span className="stat-value">{game.payout}</span>
            <span className="stat-label">Payout</span>
          </div>
        </div>
        <div className="stat-box">
          <span className="stat-icon">🎯</span>
          <div>
            <span className="stat-value">{game.wins24h}</span>
            <span className="stat-label">Wins</span>
          </div>
        </div>
        <div className="stat-box">
          <span className="stat-icon">👥</span>
          <div>
            <span className="stat-value">{game.players24h}</span>
            <span className="stat-label">Players</span>
          </div>
        </div>
      </div>

      <div className="coin-game-area">
        <div className={`coin-flip ${flipAnimating ? 'flipping' : ''}`}>
          <div className="coin">
            {flipAnimating ? '🪙' : (flipResult !== null ? (flipResult === 0 ? '👑' : '🦅') : '🪙')}
          </div>
        </div>
        {flipResult !== null && !flipAnimating && (
          <div className={`result-banner ${flipResult === flipSide ? 'win' : 'lose'}`}>
            {flipResult === flipSide ? '🎉 You Won!' : '😔 Try Again'}
          </div>
        )}
      </div>

      <div className="game-controls-enhanced">
        <div className="coin-selector-enhanced">
          <button
            className={`coin-choice ${flipSide === 0 ? 'selected' : ''}`}
            onClick={() => setFlipSide(0)}
            disabled={flipAnimating}
          >
            <span className="choice-icon">👑</span>
            <span>Heads</span>
          </button>
          <button
            className={`coin-choice ${flipSide === 1 ? 'selected' : ''}`}
            onClick={() => setFlipSide(1)}
            disabled={flipAnimating}
          >
            <span className="choice-icon">🦅</span>
            <span>Tails</span>
          </button>
        </div>

        <div className="bet-amount-control">
          <label>Bet Amount (TZS)</label>
          <div className="amount-input-group">
            <button onClick={() => setFlipAmount(Math.max(1, flipAmount - 10))} disabled={flipAnimating}>−</button>
            <input 
              type="number" 
              value={flipAmount} 
              onChange={e => setFlipAmount(Math.max(1, e.target.value))}
              disabled={flipAnimating}
            />
            <button onClick={() => setFlipAmount(Number(flipAmount) + 10)} disabled={flipAnimating}>+</button>
          </div>
          <div className="quick-bets">
            <button onClick={() => setFlipAmount(10)} disabled={flipAnimating}>10</button>
            <button onClick={() => setFlipAmount(50)} disabled={flipAnimating}>50</button>
            <button onClick={() => setFlipAmount(100)} disabled={flipAnimating}>100</button>
          </div>
        </div>

        <button 
          className="play-button-enhanced primary"
          onClick={() => handlePlayGame('coinflip', addresses.FLIP_ADDRESS, 'bet', [flipSide, flipAmount], 'flip')}
          disabled={isApproving || loading || flipAnimating}
        >
          {flipAnimating ? '🪙 Flipping...' : loading ? '⏳ Processing...' : '🪙 Flip Coin'}
        </button>
      </div>
    </div>
  );

  // Similar render functions for other games would go here...
  // For brevity, I'll create a generic render for the remaining games

  const renderGenericGame = (game) => {
    if (game.id === 'roulette') {
      return (
        <div className={`enhanced-game-card ${activeGame === 'roulette' ? 'playing' : ''}`}>
          <div className="game-header-enhanced">
            <div className="game-title-section">
              <span className="game-icon-large">{game.icon}</span>
              <div>
                <h3>{game.name}</h3>
                <p className="game-subtitle">{game.description}</p>
              </div>
            </div>
            <div className="game-badges">
              {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
              {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
              {game.jackpot && <span className="badge-enhanced jackpot">💎 Jackpot</span>}
            </div>
          </div>

          <div className="game-stats-grid">
            <div className="stat-box">
              <span className="stat-icon">💰</span>
              <div>
                <span className="stat-value">{game.payout}</span>
                <span className="stat-label">Max Payout</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">🎯</span>
              <div>
                <span className="stat-value">{game.wins24h}</span>
                <span className="stat-label">Wins Today</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">👥</span>
              <div>
                <span className="stat-value">{game.players24h}</span>
                <span className="stat-label">Players</span>
              </div>
            </div>
          </div>

          <div className="game-controls-enhanced">
            <div className="bet-amount-control">
              <label>Bet Type</label>
              <div className="dice-number-selector">
                <button
                  className={`dice-num-btn ${rouletteBetType === 0 ? 'selected' : ''}`}
                  onClick={() => setRouletteBetType(0)}
                  disabled={rouletteSpinning}
                >
                  🔴 Red
                </button>
                <button
                  className={`dice-num-btn ${rouletteBetType === 1 ? 'selected' : ''}`}
                  onClick={() => setRouletteBetType(1)}
                  disabled={rouletteSpinning}
                >
                  ⚫ Black
                </button>
                <button
                  className={`dice-num-btn ${rouletteBetType === 2 ? 'selected' : ''}`}
                  onClick={() => setRouletteBetType(2)}
                  disabled={rouletteSpinning}
                >
                  🎯 Number
                </button>
              </div>
            </div>

            {rouletteBetType === 2 && (
              <div className="bet-amount-control">
                <label>Number (0-37)</label>
                <input
                  type="number"
                  value={rouletteNum}
                  min="0"
                  max="37"
                  onChange={e => setRouletteNum(Math.max(0, Math.min(37, Number(e.target.value) || 0)))}
                  disabled={rouletteSpinning}
                />
              </div>
            )}

            <div className="bet-amount-control">
              <label>Bet Amount (TZS)</label>
              <div className="amount-input-group">
                <button onClick={() => setRouletteAmount(Math.max(1, rouletteAmount - 10))} disabled={rouletteSpinning}>−</button>
                <input
                  type="number"
                  value={rouletteAmount}
                  onChange={e => setRouletteAmount(Math.max(1, Number(e.target.value) || 1))}
                  disabled={rouletteSpinning}
                />
                <button onClick={() => setRouletteAmount(rouletteAmount + 10)} disabled={rouletteSpinning}>+</button>
              </div>
              <div className="quick-bets">
                <button onClick={() => setRouletteAmount(10)} disabled={rouletteSpinning}>10</button>
                <button onClick={() => setRouletteAmount(50)} disabled={rouletteSpinning}>50</button>
                <button onClick={() => setRouletteAmount(100)} disabled={rouletteSpinning}>100</button>
              </div>
            </div>

            <button
              className="play-button-enhanced primary"
              onClick={() => handlePlayGame('roulette', game.address, 'bet', [rouletteBetType, rouletteNum, rouletteAmount], 'roulette')}
              disabled={isApproving || loading || rouletteSpinning}
            >
              {rouletteSpinning ? '🎡 Spinning...' : loading ? '⏳ Processing...' : '🎡 Spin Wheel'}
            </button>
          </div>
        </div>
      );
    }

    if (game.id === 'baccarat') {
      return (
        <div className={`enhanced-game-card ${activeGame === 'baccarat' ? 'playing' : ''}`}>
          <div className="game-header-enhanced">
            <div className="game-title-section">
              <span className="game-icon-large">{game.icon}</span>
              <div>
                <h3>{game.name}</h3>
                <p className="game-subtitle">{game.description}</p>
              </div>
            </div>
            <div className="game-badges">
              {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
              {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
              {game.jackpot && <span className="badge-enhanced jackpot">💎 Jackpot</span>}
            </div>
          </div>

          <div className="game-stats-grid">
            <div className="stat-box">
              <span className="stat-icon">💰</span>
              <div>
                <span className="stat-value">{game.payout}</span>
                <span className="stat-label">Max Payout</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">🎯</span>
              <div>
                <span className="stat-value">{game.wins24h}</span>
                <span className="stat-label">Wins Today</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">👥</span>
              <div>
                <span className="stat-value">{game.players24h}</span>
                <span className="stat-label">Players</span>
              </div>
            </div>
          </div>

          <div className="game-controls-enhanced">
            <div className="coin-selector-enhanced">
              <button
                className={`coin-choice ${baccaratBetType === 0 ? 'selected' : ''}`}
                onClick={() => setBaccaratBetType(0)}
              >
                <span className="choice-icon">👤</span>
                <span>Player</span>
              </button>
              <button
                className={`coin-choice ${baccaratBetType === 1 ? 'selected' : ''}`}
                onClick={() => setBaccaratBetType(1)}
              >
                <span className="choice-icon">🏦</span>
                <span>Banker</span>
              </button>
              <button
                className={`coin-choice ${baccaratBetType === 2 ? 'selected' : ''}`}
                onClick={() => setBaccaratBetType(2)}
              >
                <span className="choice-icon">🤝</span>
                <span>Tie</span>
              </button>
            </div>

            <div className="bet-amount-control">
              <label>Bet Amount (TZS)</label>
              <div className="amount-input-group">
                <button onClick={() => setBaccaratAmount(Math.max(1, baccaratAmount - 10))}>−</button>
                <input
                  type="number"
                  value={baccaratAmount}
                  onChange={e => setBaccaratAmount(Math.max(1, Number(e.target.value) || 1))}
                />
                <button onClick={() => setBaccaratAmount(baccaratAmount + 10)}>+</button>
              </div>
              <div className="quick-bets">
                <button onClick={() => setBaccaratAmount(10)}>10</button>
                <button onClick={() => setBaccaratAmount(50)}>50</button>
                <button onClick={() => setBaccaratAmount(100)}>100</button>
              </div>
            </div>

            <button
              className="play-button-enhanced primary"
              onClick={() => handlePlayGame('baccarat', game.address, 'bet', [baccaratBetType, baccaratAmount], 'baccarat')}
              disabled={isApproving || loading}
            >
              {loading ? '⏳ Processing...' : '🃏 Deal Cards'}
            </button>
          </div>
        </div>
      );
    }

    if (game.id === 'blackjack') {
      return (
        <div className={`enhanced-game-card ${activeGame === 'blackjack' ? 'playing' : ''}`}>
          <div className="game-header-enhanced">
            <div className="game-title-section">
              <span className="game-icon-large">{game.icon}</span>
              <div>
                <h3>{game.name}</h3>
                <p className="game-subtitle">{game.description}</p>
              </div>
            </div>
            <div className="game-badges">
              {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
              {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
              {game.jackpot && <span className="badge-enhanced jackpot">💎 Jackpot</span>}
            </div>
          </div>

          <div className="game-stats-grid">
            <div className="stat-box">
              <span className="stat-icon">💰</span>
              <div>
                <span className="stat-value">{game.payout}</span>
                <span className="stat-label">Max Payout</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">🎯</span>
              <div>
                <span className="stat-value">{game.wins24h}</span>
                <span className="stat-label">Wins Today</span>
              </div>
            </div>
            <div className="stat-box">
              <span className="stat-icon">👥</span>
              <div>
                <span className="stat-value">{game.players24h}</span>
                <span className="stat-label">Players</span>
              </div>
            </div>
          </div>

          <div className="game-controls-enhanced">
            <div className="bet-amount-control">
              <label>Bet Amount (TZS)</label>
              <div className="amount-input-group">
                <button onClick={() => setBlackjackAmount(Math.max(1, blackjackAmount - 10))}>−</button>
                <input
                  type="number"
                  value={blackjackAmount}
                  onChange={e => setBlackjackAmount(Math.max(1, Number(e.target.value) || 1))}
                />
                <button onClick={() => setBlackjackAmount(blackjackAmount + 10)}>+</button>
              </div>
              <div className="quick-bets">
                <button onClick={() => setBlackjackAmount(10)}>10</button>
                <button onClick={() => setBlackjackAmount(50)}>50</button>
                <button onClick={() => setBlackjackAmount(100)}>100</button>
              </div>
            </div>

            <button
              className="play-button-enhanced primary"
              onClick={() => handlePlayGame('blackjack', game.address, 'startGame', [blackjackAmount], 'blackjack')}
              disabled={isApproving || loading}
            >
              {loading ? '⏳ Processing...' : '🎴 New Game'}
            </button>

            <div className="game-controls-enhanced">
              <button
                className="play-button-enhanced primary"
                onClick={() => handlePlayGame('blackjack', game.address, 'hit', [], 'blackjack')}
                disabled={isApproving || loading}
              >
                👊 Hit
              </button>
              <button
                className="play-button-enhanced primary"
                onClick={() => handlePlayGame('blackjack', game.address, 'stand', [], 'blackjack')}
                disabled={isApproving || loading}
              >
                ✋ Stand
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (game.id === 'slots') {
      return (
        <div className={`enhanced-game-card ${activeGame === 'slots' ? 'playing' : ''}`}>
          <div className="game-header-enhanced">
            <div className="game-title-section">
              <span className="game-icon-large">{game.icon}</span>
              <div>
                <h3>{game.name}</h3>
                <p className="game-subtitle">{game.description}</p>
              </div>
            </div>
            <div className="game-badges">
              {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
              {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
              {game.jackpot && <span className="badge-enhanced jackpot">💎 Jackpot</span>}
            </div>
          </div>

          <div className="dice-game-area">
            <div className={`dice-display ${slotsSpinning ? 'rolling' : ''}`}>
              <div className="dice-cube">
                {slotsReels.join(' ')}
              </div>
            </div>
          </div>

          <div className="game-controls-enhanced">
            <div className="bet-amount-control">
              <label>Bet Amount (TZS)</label>
              <div className="amount-input-group">
                <button onClick={() => setSlotsAmount(Math.max(1, slotsAmount - 10))} disabled={slotsSpinning}>−</button>
                <input
                  type="number"
                  value={slotsAmount}
                  onChange={e => setSlotsAmount(Math.max(1, Number(e.target.value) || 1))}
                  disabled={slotsSpinning}
                />
                <button onClick={() => setSlotsAmount(slotsAmount + 10)} disabled={slotsSpinning}>+</button>
              </div>
              <div className="quick-bets">
                <button onClick={() => setSlotsAmount(10)} disabled={slotsSpinning}>10</button>
                <button onClick={() => setSlotsAmount(50)} disabled={slotsSpinning}>50</button>
                <button onClick={() => setSlotsAmount(100)} disabled={slotsSpinning}>100</button>
              </div>
            </div>

            <button
              className="play-button-enhanced primary pulse"
              onClick={() => handlePlayGame('slots', game.address, 'spin', [slotsAmount], 'slots')}
              disabled={isApproving || loading || slotsSpinning}
            >
              {slotsSpinning ? '🔄 Spinning...' : loading ? '⏳ Processing...' : '🎰 Spin to Win'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="enhanced-game-card">
        <div className="game-header-enhanced">
          <div className="game-title-section">
            <span className="game-icon-large">{game.icon}</span>
            <div>
              <h3>{game.name}</h3>
              <p className="game-subtitle">{game.description}</p>
            </div>
          </div>
          <div className="game-badges">
            {game.popular && <span className="badge-enhanced popular">🔥 Popular</span>}
            {game.hot && <span className="badge-enhanced hot">⚡ Hot</span>}
            {game.jackpot && <span className="badge-enhanced jackpot">💎 Jackpot</span>}
          </div>
        </div>

        <div className="game-stats-grid">
          <div className="stat-box">
            <span className="stat-icon">💰</span>
            <div>
              <span className="stat-value">{game.payout}</span>
              <span className="stat-label">Max Payout</span>
            </div>
          </div>
          <div className="stat-box">
            <span className="stat-icon">🎯</span>
            <div>
              <span className="stat-value">{game.wins24h}</span>
              <span className="stat-label">Wins Today</span>
            </div>
          </div>
          <div className="stat-box">
            <span className="stat-icon">👥</span>
            <div>
              <span className="stat-value">{game.players24h}</span>
              <span className="stat-label">Players</span>
            </div>
          </div>
        </div>

        <div className="game-coming-soon">
          <p>Full interactive version coming soon!</p>
          <p className="hint">Use the controls below to play now</p>
        </div>
      </div>
    );
  };

  return (
    <div className="enhanced-casino">
      {/* Jackpot Ticker */}
      <div className="jackpot-ticker">
        <div className="ticker-content">
          <span className="ticker-icon">💎</span>
          <span className="ticker-label">MEGA JACKPOT:</span>
          <span className="ticker-amount">{jackpot.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TZS</span>
          <div className="ticker-pulse"></div>
        </div>
      </div>

      {/* Casino Header */}
      <div className="casino-header-enhanced">
        <div className="header-left">
          <h2>🎰 Premium Casino</h2>
          <p>Experience world-class gaming on the blockchain</p>
        </div>
        <div className="header-stats">
          <div className="header-stat">
            <span className="stat-number">{totalGames.toLocaleString()}</span>
            <span className="stat-text">Games Played</span>
          </div>
          <div className="header-stat">
            <span className="stat-number">{totalWinners.toLocaleString()}</span>
            <span className="stat-text">Winners</span>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="category-filter-enhanced">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`filter-btn-enhanced ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            <span className="filter-icon">{cat.icon}</span>
            <span className="filter-name">{cat.name}</span>
            <span className="filter-count">{cat.count}</span>
          </button>
        ))}
      </div>

      <div className="casino-layout">
        {/* Main Games Area */}
        <div className="games-area-enhanced">
          {filteredGames.map(game => {
            if (game.id === 'dice') return <div key={game.id}>{renderDiceGame(game)}</div>;
            if (game.id === 'coinflip') return <div key={game.id}>{renderCoinFlipGame(game)}</div>;
            return <div key={game.id}>{renderGenericGame(game)}</div>;
          })}
        </div>

        {/* Sidebar */}
        <div className="casino-sidebar">
          {/* Recent Wins */}
          <div className="sidebar-panel recent-wins">
            <h4>🏆 Recent Big Wins</h4>
            <div className="wins-list">
              {recentWins.map((win, idx) => (
                <div key={idx} className="win-item">
                  <div className="win-info">
                    <span className="win-game">{win.game}</span>
                    <span className="win-player">{win.player}</span>
                  </div>
                  <div className="win-details">
                    <span className="win-amount">+{win.amount} TZS</span>
                    <span className="win-time">{win.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Promotions */}
          <div className="sidebar-panel promotions">
            <h4>🎁 Active Promotions</h4>
            <div className="promo-item">
              <div className="promo-icon">🎰</div>
              <div className="promo-content">
                <h5>First Deposit Bonus</h5>
                <p>Get 100% match up to 1000 TZS</p>
              </div>
            </div>
            <div className="promo-item">
              <div className="promo-icon">🔥</div>
              <div className="promo-content">
                <h5>Weekend Special</h5>
                <p>2x rewards on all slots</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnhancedCasino;

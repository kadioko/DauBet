import React, { useState, useEffect } from 'react';
import './EnhancedSportsBetting.css';
import { useLanguage } from '../contexts/LanguageContext';

function EnhancedSportsBetting({ 
  placeSportsBet, 
  isApproving, 
  loading,
  bettingAddress
}) {
  const { t } = useLanguage();
  const [betSlip, setBetSlip] = useState([]);
  const [selectedSport, setSelectedSport] = useState('football');
  const [viewMode, setViewMode] = useState('live'); // live, upcoming, popular
  const [totalBets, setTotalBets] = useState(45789);
  const [activePlayers, setActivePlayers] = useState(3247);

  // Mock live match data with more details
  const liveMatches = {
    football: [
      {
        id: 1,
        league: 'Premier League',
        homeTeam: 'Manchester United',
        awayTeam: 'Liverpool',
        homeOdds: 2.10,
        awayOdds: 3.20,
        drawOdds: 3.40,
        live: true,
        time: '65\'',
        score: '1 - 1',
        possession: [52, 48],
        shots: [8, 6],
        trending: true
      },
      {
        id: 2,
        league: 'La Liga',
        homeTeam: 'Barcelona',
        awayTeam: 'Real Madrid',
        homeOdds: 2.45,
        awayOdds: 2.80,
        drawOdds: 3.10,
        live: false,
        time: 'Tomorrow 20:00',
        trending: true
      },
      {
        id: 3,
        league: 'Champions League',
        homeTeam: 'Bayern Munich',
        awayTeam: 'PSG',
        homeOdds: 1.95,
        awayOdds: 3.60,
        drawOdds: 3.50,
        live: false,
        time: 'Tomorrow 21:00'
      },
      {
        id: 4,
        league: 'Serie A',
        homeTeam: 'AC Milan',
        awayTeam: 'Inter Milan',
        homeOdds: 2.65,
        awayOdds: 2.55,
        drawOdds: 3.20,
        live: true,
        time: '78\'',
        score: '0 - 2',
        possession: [45, 55],
        shots: [4, 9]
      }
    ],
    basketball: [
      {
        id: 5,
        league: 'NBA',
        homeTeam: 'Lakers',
        awayTeam: 'Warriors',
        homeOdds: 1.85,
        awayOdds: 2.00,
        live: true,
        time: 'Q3 - 8:45',
        score: '85 - 78',
        trending: true
      },
      {
        id: 6,
        league: 'NBA',
        homeTeam: 'Celtics',
        awayTeam: 'Nets',
        homeOdds: 1.70,
        awayOdds: 2.20,
        live: false,
        time: 'Today 22:30'
      },
      {
        id: 7,
        league: 'NBA',
        homeTeam: 'Bulls',
        awayTeam: 'Heat',
        homeOdds: 2.10,
        awayOdds: 1.75,
        live: false,
        time: 'Today 23:00'
      }
    ],
    tennis: [
      {
        id: 8,
        league: 'ATP Finals',
        homeTeam: 'Djokovic',
        awayTeam: 'Nadal',
        homeOdds: 1.65,
        awayOdds: 2.30,
        live: true,
        time: 'Set 2 - 4:3',
        score: '6-4, 4-3',
        trending: true
      },
      {
        id: 9,
        league: 'ATP Finals',
        homeTeam: 'Federer',
        awayTeam: 'Murray',
        homeOdds: 1.55,
        awayOdds: 2.50,
        live: false,
        time: 'Tomorrow 15:00'
      }
    ]
  };

  const sports = [
    { id: 'football', name: 'Football', icon: '⚽', matches: liveMatches.football.length },
    { id: 'basketball', name: 'Basketball', icon: '🏀', matches: liveMatches.basketball.length },
    { id: 'tennis', name: 'Tennis', icon: '🎾', matches: liveMatches.tennis.length },
  ];

  const viewModes = [
    { id: 'live', name: 'Live Now', icon: '🔴' },
    { id: 'upcoming', name: 'Upcoming', icon: '📅' },
    { id: 'popular', name: 'Popular', icon: '🔥' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTotalBets(prev => prev + Math.floor(Math.random() * 5));
      setActivePlayers(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const addToBetSlip = (match, betType, odds) => {
    if (betType === 'draw') {
      return;
    }

    const bet = {
      matchId: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      league: match.league,
      betType,
      odds,
      amount: 10
    };
    
    const exists = betSlip.find(b => b.matchId === match.id && b.betType === betType);
    if (!exists) {
      setBetSlip([...betSlip, bet]);
    }
  };

  const removeFromBetSlip = (index) => {
    setBetSlip(betSlip.filter((_, i) => i !== index));
  };

  const updateBetAmount = (index, amount) => {
    const updated = [...betSlip];
    updated[index].amount = amount;
    setBetSlip(updated);
  };

  const placeBet = async (bet) => {
    const team =
      bet.betType === 'home' ? 1 :
      bet.betType === 'away' ? 2 :
      null;

    if (!team) {
      console.warn('Unsupported bet type for on-chain betting');
      return;
    }

    try {
      await placeSportsBet(bet.matchId, team, bet.amount);
      removeFromBetSlip(betSlip.indexOf(bet));
    } catch (error) {
      console.error('Bet error:', error);
    }
  };

  const getTotalOdds = () => {
    return betSlip.reduce((acc, bet) => acc * bet.odds, 1).toFixed(2);
  };

  const getTotalStake = () => {
    return betSlip.reduce((acc, bet) => acc + Number(bet.amount), 0);
  };

  const getPotentialWin = () => {
    return (getTotalStake() * getTotalOdds()).toFixed(2);
  };

  const filteredMatches = liveMatches[selectedSport]?.filter(m => {
    if (viewMode === 'live') return m.live;
    if (viewMode === 'upcoming') return !m.live;
    if (viewMode === 'popular') return m.trending;
    return true;
  }) || [];

  const renderMatch = (match) => (
    <div key={match.id} className={`enhanced-match-card ${match.live ? 'live-match' : ''} ${match.trending ? 'trending' : ''}`}>
      {match.trending && <div className="trending-indicator">🔥 TRENDING</div>}
      
      <div className="match-league-header">
        <span className="league-badge">{match.league}</span>
        {match.live ? (
          <div className="live-indicator-badge">
            <span className="pulse-circle"></span>
            <span>LIVE {match.time}</span>
          </div>
        ) : (
          <span className="match-time-badge">📅 {match.time}</span>
        )}
      </div>

      <div className="match-teams-section">
        <div className="team-row">
          <span className="team-name-enhanced">{match.homeTeam}</span>
          {match.live && <span className="live-score">{match.score?.split(' - ')[0]}</span>}
        </div>
        <div className="vs-divider">VS</div>
        <div className="team-row">
          <span className="team-name-enhanced">{match.awayTeam}</span>
          {match.live && <span className="live-score">{match.score?.split(' - ')[1]}</span>}
        </div>
      </div>

      {match.live && match.possession && (
        <div className="live-stats">
          <div className="stat-row">
            <span className="stat-label">Possession</span>
            <div className="possession-bar">
              <div className="possession-home" style={{width: `${match.possession[0]}%`}}></div>
            </div>
            <span className="stat-values">{match.possession[0]}% - {match.possession[1]}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Shots</span>
            <span className="stat-values">{match.shots[0]} - {match.shots[1]}</span>
          </div>
        </div>
      )}

      <div className="odds-section-enhanced">
        <button 
          className="odds-button home-odds"
          onClick={() => addToBetSlip(match, 'home', match.homeOdds)}
        >
          <span className="odds-label">{match.homeTeam}</span>
          <span className="odds-value-large">{match.homeOdds.toFixed(2)}</span>
        </button>
        
        {match.drawOdds && (
          <button 
            className="odds-button draw-odds"
            disabled
            title={t('drawTooltipEnhanced')}
          >
            <span className="odds-label">Draw</span>
            <span className="odds-value-large">{match.drawOdds.toFixed(2)}</span>
          </button>
        )}
        
        <button 
          className="odds-button away-odds"
          onClick={() => addToBetSlip(match, 'away', match.awayOdds)}
        >
          <span className="odds-label">{match.awayTeam}</span>
          <span className="odds-value-large">{match.awayOdds.toFixed(2)}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="enhanced-sports-betting">
      {/* Hero Section */}
      <div className="sports-hero-section">
        <div className="hero-content">
          <h2>⚽ Live Sports Betting</h2>
          <p>Bet on live matches with real-time odds</p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat-item">
            <span className="hero-stat-value">{totalBets.toLocaleString()}</span>
            <span className="hero-stat-label">Total Bets</span>
          </div>
          <div className="hero-stat-item">
            <span className="hero-stat-value">{activePlayers.toLocaleString()}</span>
            <span className="hero-stat-label">Active Players</span>
          </div>
          <div className="hero-stat-item">
            <span className="hero-stat-value">{filteredMatches.filter(m => m.live).length}</span>
            <span className="hero-stat-label">Live Matches</span>
          </div>
        </div>
      </div>

      {/* Sports Navigation */}
      <div className="sports-nav-enhanced">
        {sports.map(sport => (
          <button
            key={sport.id}
            className={`sport-tab-enhanced ${selectedSport === sport.id ? 'active' : ''}`}
            onClick={() => setSelectedSport(sport.id)}
          >
            <span className="sport-icon-enhanced">{sport.icon}</span>
            <div className="sport-info">
              <span className="sport-name">{sport.name}</span>
              <span className="sport-matches">{sport.matches} matches</span>
            </div>
          </button>
        ))}
      </div>

      {/* View Mode Selector */}
      <div className="view-mode-selector">
        {viewModes.map(mode => (
          <button
            key={mode.id}
            className={`view-mode-btn ${viewMode === mode.id ? 'active' : ''}`}
            onClick={() => setViewMode(mode.id)}
          >
            <span>{mode.icon}</span>
            <span>{mode.name}</span>
          </button>
        ))}
      </div>

      {/* Main Layout */}
      <div className="sports-layout-enhanced">
        {/* Matches Area */}
        <div className="matches-area-enhanced">
          {filteredMatches.length > 0 ? (
            filteredMatches.map(match => renderMatch(match))
          ) : (
            <div className="no-matches">
              <span className="no-matches-icon">📭</span>
              <p>No matches available</p>
              <p className="no-matches-hint">Try switching to a different view</p>
            </div>
          )}
        </div>

        {/* Enhanced Bet Slip */}
        <div className="bet-slip-enhanced">
          <div className="bet-slip-header-enhanced">
            <div className="bet-slip-title">
              <span className="slip-icon">🎫</span>
              <span>Bet Slip</span>
              {betSlip.length > 0 && <span className="bet-count-badge">{betSlip.length}</span>}
            </div>
            {betSlip.length > 0 && (
              <button className="clear-all-btn" onClick={() => setBetSlip([])}>
                Clear All
              </button>
            )}
          </div>

          {betSlip.length === 0 ? (
            <div className="empty-bet-slip">
              <span className="empty-icon">🎯</span>
              <h4>Your bet slip is empty</h4>
              <p>Click on odds to add bets</p>
            </div>
          ) : (
            <>
              <div className="bet-slip-items-enhanced">
                {betSlip.map((bet, index) => (
                  <div key={index} className="bet-slip-item-enhanced">
                    <div className="bet-item-header">
                      <div className="bet-match-info">
                        <span className="bet-league-mini">{bet.league}</span>
                        <span className="bet-teams-mini">{bet.homeTeam} vs {bet.awayTeam}</span>
                      </div>
                      <button 
                        className="remove-bet-btn"
                        onClick={() => removeFromBetSlip(index)}
                      >
                        ✕
                      </button>
                    </div>
                    
                    <div className="bet-selection-display">
                      <span className="selected-team">
                        {bet.betType === 'home' ? bet.homeTeam : bet.betType === 'draw' ? 'Draw' : bet.awayTeam}
                      </span>
                      <span className="selected-odds">@ {bet.odds.toFixed(2)}</span>
                    </div>

                    <div className="bet-amount-section">
                      <label>Amount (TZS)</label>
                      <div className="amount-controls">
                        <button onClick={() => updateBetAmount(index, Math.max(1, bet.amount - 10))}>−</button>
                        <input
                          type="number"
                          value={bet.amount}
                          onChange={(e) => updateBetAmount(index, Math.max(1, Number(e.target.value)))}
                          min="1"
                        />
                        <button onClick={() => updateBetAmount(index, bet.amount + 10)}>+</button>
                      </div>
                    </div>

                    <div className="potential-return">
                      <span>Potential Return:</span>
                      <span className="return-amount">{(bet.amount * bet.odds).toFixed(2)} TZS</span>
                    </div>

                    <button 
                      className="place-single-bet-btn-enhanced"
                      onClick={() => placeBet(bet)}
                      disabled={isApproving || loading}
                    >
                      {loading ? '⏳ Placing...' : '✓ Place Bet'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="bet-slip-summary-enhanced">
                <div className="summary-row-enhanced">
                  <span>Total Bets:</span>
                  <span className="summary-value">{betSlip.length}</span>
                </div>
                <div className="summary-row-enhanced">
                  <span>Total Stake:</span>
                  <span className="summary-value">{getTotalStake()} TZS</span>
                </div>
                <div className="summary-row-enhanced">
                  <span>Combined Odds:</span>
                  <span className="summary-value gold">{getTotalOdds()}x</span>
                </div>
                <div className="summary-row-enhanced total-row">
                  <span>Potential Win:</span>
                  <span className="summary-value win-amount">{getPotentialWin()} TZS</span>
                </div>
              </div>

              <button 
                className="place-all-bets-btn-enhanced"
                disabled={isApproving || loading}
                onClick={() => betSlip.forEach(bet => placeBet(bet))}
              >
                {loading ? '⏳ Processing...' : `🎯 Place All Bets (${betSlip.length})`}
              </button>
            </>
          )}

          {/* Quick Stats */}
          <div className="quick-stats-panel">
            <h5>💡 Quick Stats</h5>
            <div className="quick-stat">
              <span>Highest Odds:</span>
              <span className="stat-highlight">3.60x</span>
            </div>
            <div className="quick-stat">
              <span>Most Popular:</span>
              <span className="stat-highlight">Man Utd vs Liverpool</span>
            </div>
            <div className="quick-stat">
              <span>Avg Bet:</span>
              <span className="stat-highlight">45 TZS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnhancedSportsBetting;

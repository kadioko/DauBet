import React, { useState, useEffect, useCallback } from 'react';
import './ModernSportsBetting.css';
import { useLanguage } from '../contexts/LanguageContext';

const ODDS_API_KEY = 'b144ce3ccdf742ad3c6edeb7d5b75afe';
const ODDS_API_BASE = 'https://api.the-odds-api.com/v4';

function ModernSportsBetting({ 
  placeSportsBet, 
  isApproving, 
  loading,
  bettingAddress
}) {
  const { t } = useLanguage();
  const [betSlip, setBetSlip] = useState([]);
  const [selectedSport, setSelectedSport] = useState('football');
  const [liveMatchesData, setLiveMatchesData] = useState(null);
  const [isLoadingOdds, setIsLoadingOdds] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);

  // Mock live matches data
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
        score: '1 - 1'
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
        time: 'Tomorrow 20:00'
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
      }
    ],
    basketball: [
      {
        id: 4,
        league: 'NBA',
        homeTeam: 'Lakers',
        awayTeam: 'Warriors',
        homeOdds: 1.85,
        awayOdds: 2.00,
        live: true,
        time: 'Q3 - 8:45',
        score: '85 - 78'
      },
      {
        id: 5,
        league: 'NBA',
        homeTeam: 'Celtics',
        awayTeam: 'Nets',
        homeOdds: 1.70,
        awayOdds: 2.20,
        live: false,
        time: 'Today 22:30'
      }
    ],
    tennis: [
      {
        id: 6,
        league: 'ATP Finals',
        homeTeam: 'Djokovic',
        awayTeam: 'Nadal',
        homeOdds: 1.65,
        awayOdds: 2.30,
        live: true,
        time: 'Set 2 - 4:3',
        score: '6-4, 4-3'
      }
    ]
  };

  const sports = [
    { id: 'football', name: 'Football', icon: '⚽', apiSport: 'soccer_epl' },
    { id: 'basketball', name: 'Basketball', icon: '🏀', apiSport: 'basketball_nba' },
    { id: 'tennis', name: 'Tennis', icon: '🎾', apiSport: 'tennis_atp' },
  ];

  const fetchLiveOdds = useCallback(async () => {
    const sport = sports.find(s => s.id === selectedSport);
    if (!sport?.apiSport) return;

    setIsLoadingOdds(true);
    try {
      const response = await fetch(
        `${ODDS_API_BASE}/sports/${sport.apiSport}/odds/?apiKey=${ODDS_API_KEY}&regions=us&markets=h2h&oddsFormat=decimal`
      );
      
      if (!response.ok) throw new Error('API request failed');
      
      const data = await response.json();
      
      // Transform API data to our format
      const transformedMatches = data.slice(0, 5).map((game, index) => {
        const bookmaker = game.bookmakers[0];
        const h2hMarket = bookmaker?.markets?.find(m => m.key === 'h2h');
        const outcomes = h2hMarket?.outcomes || [];
        
        return {
          id: index + 1,
          league: game.sport_title,
          homeTeam: game.home_team,
          awayTeam: game.away_team,
          homeOdds: outcomes.find(o => o.name === game.home_team)?.price || 2.0,
          awayOdds: outcomes.find(o => o.name === game.away_team)?.price || 2.0,
          drawOdds: outcomes.find(o => o.name === 'Draw')?.price,
          live: new Date(game.commence_time) < new Date(),
          time: new Date(game.commence_time).toLocaleString()
        };
      });

      setLiveMatchesData(transformedMatches);
      setLastUpdated(new Date());
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching odds:', error);
      setUsingMockData(true);
      setLiveMatchesData(null);
    } finally {
      setIsLoadingOdds(false);
    }
  }, [selectedSport]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch live odds from The Odds API
  useEffect(() => {
    fetchLiveOdds();
    // Update every 10 minutes to stay within free tier
    const interval = setInterval(fetchLiveOdds, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchLiveOdds]);

  // Use real data if available, otherwise fall back to mock
  const displayMatches = liveMatchesData || liveMatches[selectedSport] || [];

  const addToBetSlip = (match, betType, odds) => {
    if (betType === 'draw') {
      return;
    }

    const bet = {
      matchId: match.id,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      betType,
      odds,
      amount: 10
    };
    
    // Check if bet already exists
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

  const renderMatch = (match) => (
    <div key={match.id} className={`match-card ${match.live ? 'live' : ''}`}>
      <div className="match-header">
        <span className="match-league">{match.league}</span>
        {match.live ? (
          <span className="live-badge">🔴 LIVE {match.time}</span>
        ) : (
          <span className="match-time">📅 {match.time}</span>
        )}
      </div>

      <div className="match-teams">
        <div className="team">
          <span className="team-name">{match.homeTeam}</span>
          {match.live && <span className="team-score">{match.score?.split(' - ')[0]}</span>}
        </div>
        <div className="vs">vs</div>
        <div className="team">
          <span className="team-name">{match.awayTeam}</span>
          {match.live && <span className="team-score">{match.score?.split(' - ')[1]}</span>}
        </div>
      </div>

      <div className="match-odds">
        <button 
          className="odds-btn home"
          onClick={() => addToBetSlip(match, 'home', match.homeOdds)}
        >
          <span className="odds-label">{match.homeTeam}</span>
          <span className="odds-value">{match.homeOdds.toFixed(2)}</span>
        </button>
        
        {match.drawOdds && (
          <button 
            className="odds-btn draw"
            disabled
            title={t('drawTooltipModern')}
          >
            <span className="odds-label">Draw</span>
            <span className="odds-value">{match.drawOdds.toFixed(2)}</span>
          </button>
        )}
        
        <button 
          className="odds-btn away"
          onClick={() => addToBetSlip(match, 'away', match.awayOdds)}
        >
          <span className="odds-label">{match.awayTeam}</span>
          <span className="odds-value">{match.awayOdds.toFixed(2)}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="modern-sports-betting">
      <div className="sports-header">
        <div className="header-content">
          <h2>⚽ Sports Betting</h2>
          <p>Live betting on your favorite sports</p>
          {usingMockData && (
            <div className="mock-data-badge">
              <span>📊 Demo Data</span>
            </div>
          )}
          {!usingMockData && lastUpdated && (
            <div className="real-data-badge">
              <span>✅ Live Odds</span>
              <span className="update-time">Updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
        </div>
        <div className="live-indicator">
          <span className="pulse-dot"></span>
          <span>{displayMatches.filter(m => m.live).length || 0} Live Matches</span>
        </div>
      </div>

      <div className="sports-nav">
        {sports.map(sport => (
          <button
            key={sport.id}
            className={`sport-btn ${selectedSport === sport.id ? 'active' : ''}`}
            onClick={() => setSelectedSport(sport.id)}
          >
            <span className="sport-icon">{sport.icon}</span>
            <span>{sport.name}</span>
            <span className="match-count">{liveMatches[sport.id]?.length || 0}</span>
          </button>
        ))}
      </div>

      <div className="betting-layout">
        <div className="matches-section">
          <div className="section-header">
            <h3>📊 Available Matches</h3>
            <span className="match-count-badge">{liveMatches[selectedSport]?.length || 0} matches</span>
          </div>
          
          <div className="matches-grid">
            {isLoadingOdds ? (
              <div className="loading-odds">
                <div className="spinner"></div>
                <p>Loading live odds...</p>
              </div>
            ) : displayMatches.length > 0 ? (
              displayMatches.map(match => renderMatch(match))
            ) : (
              <div className="no-matches">
                <p>No matches available at the moment</p>
              </div>
            )}
          </div>
        </div>

        <div className="bet-slip-section">
          <div className="bet-slip">
            <div className="bet-slip-header">
              <h3>🎫 Bet Slip</h3>
              {betSlip.length > 0 && (
                <button 
                  className="clear-btn"
                  onClick={() => setBetSlip([])}
                >
                  Clear All
                </button>
              )}
            </div>

            {betSlip.length === 0 ? (
              <div className="empty-slip">
                <span className="empty-icon">🎯</span>
                <p>Your bet slip is empty</p>
                <p className="empty-hint">Click on odds to add selections</p>
              </div>
            ) : (
              <>
                <div className="bet-slip-items">
                  {betSlip.map((bet, index) => (
                    <div key={index} className="bet-slip-item">
                      <div className="bet-info">
                        <div className="bet-match">
                          <span className="bet-teams">{bet.homeTeam} vs {bet.awayTeam}</span>
                          <button 
                            className="remove-btn"
                            onClick={() => removeFromBetSlip(index)}
                          >
                            ×
                          </button>
                        </div>
                        <div className="bet-selection">
                          <span className="bet-type">{bet.betType === 'home' ? bet.homeTeam : bet.betType === 'draw' ? 'Draw' : bet.awayTeam}</span>
                          <span className="bet-odds">@ {bet.odds.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="bet-amount-input">
                        <label>Amount (TZS)</label>
                        <input
                          type="number"
                          value={bet.amount}
                          onChange={(e) => updateBetAmount(index, Number(e.target.value))}
                          min="1"
                        />
                      </div>
                      <button 
                        className="place-single-bet-btn"
                        onClick={() => placeBet(bet)}
                        disabled={isApproving || loading}
                      >
                        {loading ? '🔄 Placing...' : '✓ Place Bet'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bet-slip-summary">
                  <div className="summary-row">
                    <span>Total Stake:</span>
                    <span className="summary-value">{getTotalStake()} TZS</span>
                  </div>
                  <div className="summary-row">
                    <span>Total Odds:</span>
                    <span className="summary-value">{getTotalOdds()}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Potential Win:</span>
                    <span className="summary-value highlight">{getPotentialWin()} TZS</span>
                  </div>
                </div>

                <button 
                  className="place-all-bets-btn"
                  disabled={isApproving || loading}
                  onClick={() => betSlip.forEach(bet => placeBet(bet))}
                >
                  {loading ? '🔄 Processing...' : `🎯 Place All Bets (${betSlip.length})`}
                </button>
              </>
            )}
          </div>

          <div className="betting-tips">
            <div className="tip-header">
              <span className="tip-icon">💡</span>
              <span>Betting Tips</span>
            </div>
            <ul>
              <li>✓ Check live stats before betting</li>
              <li>✓ Manage your bankroll wisely</li>
              <li>✓ Live odds update in real-time</li>
              <li>✓ Maximum bet: 1000 TZS</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModernSportsBetting;

/**
 * NBA API Integration (balldontlie.io)
 * Free tier: Unlimited requests
 * Docs: https://www.balldontlie.io/
 */

const NBA_API_BASE = 'https://www.balldontlie.io/api/v1';

// Cache
const cache = {
  games: null,
  gamesTimestamp: 0,
  teams: null,
  players: {},
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Get today's NBA games
 */
export const getTodaysGames = async () => {
  const now = Date.now();
  
  if (cache.games && now - cache.gamesTimestamp < CACHE_DURATION) {
    return cache.games;
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await fetch(
      `${NBA_API_BASE}/games?dates[]=${today}`
    );
    
    if (!response.ok) throw new Error('NBA API error');
    
    const data = await response.json();
    const games = data.data?.map(game => ({
      id: game.id,
      date: game.date,
      homeTeam: game.home_team.full_name,
      homeTeamAbbr: game.home_team.abbreviation,
      awayTeam: game.visitor_team.full_name,
      awayTeamAbbr: game.visitor_team.abbreviation,
      homeScore: game.home_team_score,
      awayScore: game.visitor_team_score,
      status: game.status,
      period: game.period,
      time: game.time,
      isPostseason: game.postseason,
    })) || [];
    
    cache.games = games;
    cache.gamesTimestamp = now;
    
    return games;
  } catch (error) {
    console.error('[NBA API] Error fetching games:', error);
    return [];
  }
};

/**
 * Get upcoming NBA games
 * @param {number} days - Number of days ahead to fetch
 */
export const getUpcomingGames = async (days = 7) => {
  try {
    const dates = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    const response = await fetch(
      `${NBA_API_BASE}/games?dates[]=${dates.join('&dates[]=')}`
    );
    
    if (!response.ok) throw new Error('NBA API error');
    
    const data = await response.json();
    return data.data?.map(game => ({
      id: game.id,
      date: game.date,
      homeTeam: game.home_team.full_name,
      homeTeamAbbr: game.home_team.abbreviation,
      awayTeam: game.visitor_team.full_name,
      awayTeamAbbr: game.visitor_team.abbreviation,
      status: game.status,
    })) || [];
  } catch (error) {
    console.error('[NBA API] Error fetching upcoming games:', error);
    return [];
  }
};

/**
 * Get all NBA teams
 */
export const getTeams = async () => {
  if (cache.teams) {
    return cache.teams;
  }

  try {
    const response = await fetch(`${NBA_API_BASE}/teams`);
    
    if (!response.ok) throw new Error('NBA API error');
    
    const data = await response.json();
    cache.teams = data.data?.map(team => ({
      id: team.id,
      name: team.full_name,
      abbreviation: team.abbreviation,
      city: team.city,
      conference: team.conference,
      division: team.division,
    })) || [];
    
    return cache.teams;
  } catch (error) {
    console.error('[NBA API] Error fetching teams:', error);
    return [];
  }
};

/**
 * Get player stats
 * @param {number} playerId - Player ID
 */
export const getPlayerStats = async (playerId) => {
  if (cache.players[playerId]) {
    return cache.players[playerId];
  }

  try {
    const response = await fetch(
      `${NBA_API_BASE}/season_averages?player_ids[]=${playerId}`
    );
    
    if (!response.ok) throw new Error('NBA API error');
    
    const data = await response.json();
    const stats = data.data?.[0] || null;
    
    if (stats) {
      cache.players[playerId] = {
        gamesPlayed: stats.games_played,
        ppg: stats.pts,
        rpg: stats.reb,
        apg: stats.ast,
        spg: stats.stl,
        bpg: stats.blk,
        fgPct: stats.fg_pct,
        threePct: stats.fg3_pct,
        ftPct: stats.ft_pct,
      };
    }
    
    return cache.players[playerId];
  } catch (error) {
    console.error('[NBA API] Error fetching player stats:', error);
    return null;
  }
};

/**
 * Format game for betting display
 */
export const formatForBetting = (game) => ({
  id: game.id,
  league: 'NBA',
  homeTeam: game.homeTeam,
  awayTeam: game.awayTeam,
  time: new Date(game.date).toLocaleString(),
  live: game.status === 'In Progress',
  homeScore: game.homeScore,
  awayScore: game.awayScore,
  // Default spreads (would need real odds API)
  homeSpread: -3.5,
  awaySpread: 3.5,
  overUnder: 220.5,
  homeOdds: 1.91,
  awayOdds: 1.91,
});

export default {
  getTodaysGames,
  getUpcomingGames,
  getTeams,
  getPlayerStats,
  formatForBetting,
};

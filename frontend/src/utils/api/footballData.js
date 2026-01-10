/**
 * Football-Data.org API Integration
 * Free tier: 10 requests/minute
 * Docs: https://www.football-data.org/documentation/quickstart
 */

const FOOTBALL_API_BASE = 'https://api.football-data.org/v4';
const API_KEY = process.env.REACT_APP_FOOTBALL_API_KEY || '';

// Competition IDs
export const COMPETITIONS = {
  PREMIER_LEAGUE: 'PL',
  LA_LIGA: 'PD',
  BUNDESLIGA: 'BL1',
  SERIE_A: 'SA',
  LIGUE_1: 'FL1',
  CHAMPIONS_LEAGUE: 'CL',
  WORLD_CUP: 'WC',
};

const headers = API_KEY ? { 'X-Auth-Token': API_KEY } : {};

// Cache
const cache = {
  matches: {},
  standings: {},
};

/**
 * Get upcoming matches for a competition
 * @param {string} competition - Competition code (e.g., 'PL')
 */
export const getUpcomingMatches = async (competition = COMPETITIONS.PREMIER_LEAGUE) => {
  const cacheKey = `matches_${competition}`;
  const cached = cache.matches[cacheKey];
  
  if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
    return cached.data;
  }

  try {
    const response = await fetch(
      `${FOOTBALL_API_BASE}/competitions/${competition}/matches?status=SCHEDULED`,
      { headers }
    );
    
    if (!response.ok) {
      if (response.status === 429) {
        console.warn('[Football-Data] Rate limited, using cache');
        return cached?.data || [];
      }
      throw new Error('Football-Data API error');
    }
    
    const data = await response.json();
    const matches = data.matches?.slice(0, 10).map(match => ({
      id: match.id,
      competition: match.competition.name,
      homeTeam: match.homeTeam.name,
      awayTeam: match.awayTeam.name,
      homeTeamCrest: match.homeTeam.crest,
      awayTeamCrest: match.awayTeam.crest,
      utcDate: match.utcDate,
      status: match.status,
      matchday: match.matchday,
    })) || [];
    
    cache.matches[cacheKey] = { data: matches, timestamp: Date.now() };
    return matches;
  } catch (error) {
    console.error('[Football-Data] Error fetching matches:', error);
    return cached?.data || [];
  }
};

/**
 * Get live matches
 */
export const getLiveMatches = async () => {
  try {
    const response = await fetch(
      `${FOOTBALL_API_BASE}/matches?status=IN_PLAY`,
      { headers }
    );
    
    if (!response.ok) throw new Error('Football-Data API error');
    
    const data = await response.json();
    return data.matches?.map(match => ({
      id: match.id,
      competition: match.competition.name,
      homeTeam: match.homeTeam.name,
      awayTeam: match.awayTeam.name,
      homeScore: match.score.fullTime.home,
      awayScore: match.score.fullTime.away,
      minute: match.minute,
      status: match.status,
    })) || [];
  } catch (error) {
    console.error('[Football-Data] Error fetching live matches:', error);
    return [];
  }
};

/**
 * Get league standings
 * @param {string} competition - Competition code
 */
export const getStandings = async (competition = COMPETITIONS.PREMIER_LEAGUE) => {
  const cacheKey = `standings_${competition}`;
  const cached = cache.standings[cacheKey];
  
  if (cached && Date.now() - cached.timestamp < 30 * 60 * 1000) {
    return cached.data;
  }

  try {
    const response = await fetch(
      `${FOOTBALL_API_BASE}/competitions/${competition}/standings`,
      { headers }
    );
    
    if (!response.ok) throw new Error('Football-Data API error');
    
    const data = await response.json();
    const standings = data.standings?.[0]?.table?.map(team => ({
      position: team.position,
      team: team.team.name,
      crest: team.team.crest,
      played: team.playedGames,
      won: team.won,
      draw: team.draw,
      lost: team.lost,
      points: team.points,
      goalDifference: team.goalDifference,
    })) || [];
    
    cache.standings[cacheKey] = { data: standings, timestamp: Date.now() };
    return standings;
  } catch (error) {
    console.error('[Football-Data] Error fetching standings:', error);
    return cached?.data || [];
  }
};

/**
 * Format match for betting display
 */
export const formatForBetting = (match) => ({
  id: match.id,
  league: match.competition,
  homeTeam: match.homeTeam,
  awayTeam: match.awayTeam,
  time: new Date(match.utcDate).toLocaleString(),
  live: match.status === 'IN_PLAY',
  // Default odds (would need real odds API)
  homeOdds: 2.0,
  drawOdds: 3.2,
  awayOdds: 3.5,
});

export default {
  COMPETITIONS,
  getUpcomingMatches,
  getLiveMatches,
  getStandings,
  formatForBetting,
};

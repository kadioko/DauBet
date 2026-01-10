# Real Sports API Integration Options

## Free/Freemium Sports Data APIs

### 1. **The Odds API** (Recommended)
- **URL**: https://the-odds-api.com/
- **Free Tier**: 500 requests/month
- **Data**: Live odds from multiple bookmakers, sports events
- **Sports**: Football, Basketball, Tennis, Baseball, etc.
- **Pros**: Easy to integrate, real-time odds, no credit card for free tier
- **Example Endpoint**: `GET https://api.the-odds-api.com/v4/sports/{sport}/odds`

### 2. **API-Football (RapidAPI)**
- **URL**: https://www.api-football.com/
- **Free Tier**: 100 requests/day
- **Data**: Live scores, fixtures, odds, statistics
- **Sports**: Football/Soccer only
- **Pros**: Very comprehensive football data

### 3. **SportMonks**
- **URL**: https://www.sportmonks.com/
- **Free Tier**: Limited (requires signup)
- **Data**: Live scores, fixtures, odds
- **Sports**: Football, Cricket, more
- **Pros**: Good data quality

### 4. **API-Sports** 
- **URL**: https://api-sports.io/
- **Free Tier**: Various limits
- **Data**: Multiple sports coverage
- **Sports**: Football, Basketball, Baseball, Hockey, etc.

## Implementation Plan

### Phase 1: The Odds API Integration (Recommended)
1. Sign up at https://the-odds-api.com/
2. Get API key (free tier: 500 requests/month)
3. Update `ModernSportsBetting.js` to fetch live data
4. Cache responses to minimize API calls
5. Update every 60 seconds for live matches

### Sample Integration Code

```javascript
// In ModernSportsBetting.js
const API_KEY = process.env.REACT_APP_ODDS_API_KEY;
const BASE_URL = 'https://api.the-odds-api.com/v4';

const fetchLiveOdds = async (sport = 'soccer_epl') => {
  try {
    const response = await fetch(
      `${BASE_URL}/sports/${sport}/odds/?apiKey=${API_KEY}&regions=us&markets=h2h`
    );
    const data = await response.json();
    
    // Transform API data to match your format
    return data.map(game => ({
      id: game.id,
      league: game.sport_title,
      homeTeam: game.home_team,
      awayTeam: game.away_team,
      homeOdds: game.bookmakers[0]?.markets[0]?.outcomes[0]?.price || 2.0,
      awayOdds: game.bookmakers[0]?.markets[0]?.outcomes[1]?.price || 2.0,
      drawOdds: game.bookmakers[0]?.markets[0]?.outcomes[2]?.price,
      live: game.commence_time < Date.now(),
      time: new Date(game.commence_time).toLocaleString()
    }));
  } catch (error) {
    console.error('Error fetching odds:', error);
    return []; // Fallback to mock data
  }
};
```

### Phase 2: Real-time Updates
- Use `useEffect` with polling every 60 seconds
- Show "last updated" timestamp
- Implement loading states

### Phase 3: Smart Caching
- Store API responses in localStorage
- Reduce API calls by caching for 30-60 seconds
- Implement request quota monitoring

## Environment Variables Needed

Add to `frontend/.env`:
```env
REACT_APP_ODDS_API_KEY=your_api_key_here
```

## Cost Considerations

With 500 free requests/month:
- Update every 60 seconds = ~21,600 requests/month (exceeds free tier)
- Update every 5 minutes = ~4,320 requests/month (exceeds free tier)
- **Solution**: Update every 10 minutes = ~2,160 requests/month ✓ Works!
- Or: Only fetch when user visits sports page = ~500 users/month ✓ Works!

## Recommendation

1. **Start with The Odds API** (easiest, no credit card)
2. **Implement smart caching** (update every 10 min)
3. **Fallback to mock data** if API fails or quota exceeded
4. **Display "Mock Data" badge** when using fallback

## Next Steps

Want me to:
1. ✅ Create account and integrate The Odds API?
2. ✅ Implement with smart caching and fallback?
3. ✅ Add real-time update indicators?

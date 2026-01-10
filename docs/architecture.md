# Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
├─────────────────────────────────────────────────────────────┤
│  Components    │  Contexts      │  Utils                     │
│  - Casino      │  - Language    │  - API Integrations        │
│  - Sports      │  - App         │  - Error Handler           │
│  - Prediction  │                │  - Analytics               │
└────────────────┴────────────────┴────────────────────────────┘
                              │
                              │ ethers.js
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Base Network (L2)                        │
├─────────────────────────────────────────────────────────────┤
│  Casino Contracts     │  Betting      │  Utilities           │
│  - DiceRoll          │  - Sports     │  - TZS Token          │
│  - CoinFlip          │  - Prediction │  - HouseLiquidityPool │
│  - Roulette          │               │  - ReferralSystem     │
│  - Baccarat          │               │  - VRFConsumerBase    │
│  - Blackjack         │               │                       │
│  - Slots             │               │                       │
└──────────────────────┴───────────────┴───────────────────────┘
                              │
                              │ Chainlink
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
├─────────────────────────────────────────────────────────────┤
│  Chainlink VRF    │  Chainlink Functions  │  Price Feeds     │
│  (Randomness)     │  (Sports Oracle)      │  (Crypto Prices) │
└───────────────────┴───────────────────────┴──────────────────┘
```

## Smart Contract Architecture

### Core Contracts

| Contract | Purpose | Dependencies |
|----------|---------|--------------|
| TanzanianStablecoin | Platform token (TZS) | OpenZeppelin ERC20 |
| HouseLiquidityPool | Liquidity management | SafeERC20, Ownable |
| ReferralSystem | Affiliate rewards | SafeERC20 |

### Game Contracts

All game contracts inherit common patterns:

```solidity
contract GameBase is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;
    
    IERC20 public stablecoin;
    uint256 public minBet;
    uint256 public maxBet;
    
    // Common modifiers
    modifier validBet(uint256 amount) { ... }
}
```

### Contract Interactions

```
User → approve(TZS) → Game Contract
User → placeBet() → Game Contract
Game Contract → transferFrom(User) → TZS
Game Contract → requestPayout() → HouseLiquidityPool
HouseLiquidityPool → transfer() → User (if win)
```

## Frontend Architecture

### Component Structure

```
App
├── Header
│   ├── WalletInfo
│   ├── LanguageSelector
│   └── StatsDisplay
├── Navigation
│   └── CategoryTabs
└── Main Content
    ├── Casino (lazy loaded)
    │   ├── GameCards
    │   └── GameInterface
    ├── SportsBetting (lazy loaded)
    │   ├── MatchList
    │   └── BetSlip
    ├── PredictionMarkets (lazy loaded)
    │   ├── MarketList
    │   └── MarketCard
    ├── TransactionHistory (lazy loaded)
    └── AdminPanel (lazy loaded)
```

### State Management

- **React Context** for global state (language, wallet, app state)
- **Local state** for component-specific data
- **LocalStorage** for preferences (theme, language, limits)

### API Integration

External APIs are centralized in `utils/api/`:

```javascript
import { coingecko, nbaApi, newsApi } from './utils/api';

// Fetch all data
const data = await fetchDashboardData();
```

## Security Considerations

1. **Smart Contracts**
   - ReentrancyGuard on all external functions
   - SafeERC20 for token transfers
   - Pausable for emergencies
   - Access control with Ownable

2. **Frontend**
   - No private keys stored
   - Environment variables for configuration
   - Error boundaries for crash recovery

3. **Randomness**
   - Production: Chainlink VRF
   - Testing: Pseudo-random (documented limitation)

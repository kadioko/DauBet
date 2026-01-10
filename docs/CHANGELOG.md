# Changelog

All notable changes to Dau Bets will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Prediction Markets smart contract with full AMM-based pricing
- Prediction Markets frontend components (PredictionMarkets, MarketCard, CreateMarket, MarketAnalytics)
- Full internationalization support (English & Swahili)
- Modern glassmorphism UI design throughout the platform
- Loading skeleton components for better UX
- Confirmation dialogs for important actions
- Tooltip system for contextual help
- Language selector with dropdown menu
- Error boundary component for graceful error handling
- Gas reporter and contract sizer tools
- Environment validation script for deployment safety
- Comprehensive testing suite for all contracts
- Automated deployment scripts with frontend config generation
- PredictionMarkets deployment to deploy-local task
- PREDICTION_MARKETS_ABI in contract configuration

### Changed
- Improved token approval flow in casino games
- Enhanced error handling with user-friendly messages
- Optimized contract gas consumption
- Updated deployment scripts to include prediction markets
- Refactored frontend components for better maintainability

### Fixed
- Fixed contract address management issues
- Resolved token approval race conditions
- Fixed mobile responsiveness issues
- Corrected translation keys for consistency

### Security
- Added reentrancy guards to all game contracts
- Implemented access control on admin functions
- Added comprehensive input validation
- Improved randomness implementation (requires Chainlink VRF for production)

## [1.0.0] - 2024-01-15

### Added
- Initial release of Dau Bets platform
- 6 Casino games:
  - Dice Roll: Guess numbers 1-6 for 5x payout
  - Coin Flip: Heads or tails for 1.95x payout
  - Roulette: Red/Black/Number betting with varying payouts
  - Baccarat: Player/Banker/Tie betting
  - Blackjack: Classic card game with 2x payout
  - Slots: Symbol matching with variable payouts
- Sports betting contract with oracle integration framework
- TZS (Tanzanian Shilling Stablecoin) ERC20 token
- React frontend with Web3 integration
- MetaMask wallet connection
- Modern responsive design
- Basic error handling and loading states

### Security
- OpenZeppelin security libraries integration
- Basic access control implementation
- SafeMath operations (Solidity 0.8.x built-in)
- Initial security audit preparation

## [0.1.0] - 2024-01-01

### Added
- Project initialization
- Smart contract architecture design
- Basic React frontend setup
- Development environment configuration
- Initial documentation

---

## Release Schedule

- **v1.0.0**: Initial platform release (January 2024)
- **v1.1.0**: Prediction markets addition (Current)
- **v1.2.0**: Enhanced security features (Planned)
- **v1.3.0**: Mobile app release (Planned)
- **v2.0.0**: Advanced DeFi features (Future)

## Notes

### Upcoming Features
- Chainlink VRF integration for provable randomness
- Real oracle integration for sports betting
- Transaction history and user dashboard
- Admin panel for platform management
- Referral system
- Liquidity pool mechanisms
- Multi-language expansion
- Progressive Web App (PWA) features
- Social features (chat, profiles, leaderboards)
- Gamification (XP, levels, achievements)

### Known Issues
- Randomness currently uses block.timestamp (testnet only - NOT production ready)
- Some contracts not yet upgradeable (planned for v1.2.0)
- Limited test coverage for some edge cases
- Mobile wallet integration needs WalletConnect support

### Breaking Changes
None in current version. Any breaking changes will be clearly documented in future releases.

# DauBet Documentation

Welcome to the DauBet documentation. This guide covers everything you need to know about the decentralized betting platform.

## Quick Links

- [Getting Started](./getting-started.md)
- [Architecture](./architecture.md)
- [Smart Contracts](./contracts/README.md)
- [Frontend Guide](./frontend/README.md)
- [API Reference](./api/README.md)
- [Deployment](./deployment.md)

## Overview

DauBet is a decentralized betting platform built on Base network featuring:

- 🎰 **Casino Games** - Dice, Coin Flip, Roulette, Baccarat, Blackjack, Slots
- ⚽ **Sports Betting** - Live odds from multiple sports leagues
- 📊 **Prediction Markets** - Bet on future events across multiple categories
- 🌍 **Multi-language** - English, Swahili, French, Spanish, Portuguese

## Tech Stack

| Layer | Technology |
|-------|------------|
| Blockchain | Base (Ethereum L2) |
| Smart Contracts | Solidity 0.8.20, OpenZeppelin, Chainlink |
| Frontend | React 18, ethers.js v6 |
| Styling | CSS3 with CSS Variables |
| Testing | Hardhat, Jest, React Testing Library |

## Project Structure

```
daubet/
├── contracts/           # Smart contracts
│   ├── contracts/       # Solidity source files
│   ├── test/           # Contract tests
│   └── scripts/        # Deployment scripts
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── contexts/   # React contexts
│   │   ├── i18n/       # Translations
│   │   └── utils/      # Utilities & API integrations
│   └── public/         # Static assets
└── docs/               # Documentation
```

## Getting Started

See [Getting Started Guide](./getting-started.md) for setup instructions.

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## License

MIT License - see [LICENSE](../LICENSE)

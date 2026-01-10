# ⚡ Quick Start Guide

## 🚀 Get Dau Bets Running in Minutes

---

## Option 1: Test Locally (5 minutes)

### 1. Install Dependencies

```bash
# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Run Tests

```bash
cd contracts
npm test
# Should see 200+ tests passing ✅
```

### 3. Start Local Blockchain

```bash
# Terminal 1
npx hardhat node
```

### 4. Deploy Contracts

```bash
# Terminal 2
npx hardhat run scripts/deploy-and-config.js --network localhost
```

### 5. Start Frontend

```bash
cd frontend
npm start
# Opens http://localhost:3000
```

### 6. Connect & Play

- Click "Connect Wallet"
- Choose LocalHost 8545
- Start betting!

---

## Option 2: Deploy to Testnet (15 minutes)

### 1. Get Testnet ETH

Visit: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet

### 2. Setup Environment

Create `contracts/.env`:

```env
PRIVATE_KEY=your_private_key_no_0x_prefix
BASESCAN_API_KEY=your_basescan_key
```

### 3. Deploy

```bash
cd contracts
npx hardhat run scripts/deploy-and-config.js --network baseGoerli
```

### 4. Start Frontend

```bash
cd frontend
npm start
```

### 5. Switch to Base Goerli

- Open MetaMask
- Switch to Base Goerli network
- Connect wallet
- Play!

---

## Option 3: View What's Built (1 minute)

### Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview |
| `MISSION_ACCOMPLISHED.md` | Complete achievement summary |
| `TESTNET_DEPLOYMENT_GUIDE.md` | Deployment instructions |
| `GAS_OPTIMIZATION_GUIDE.md` | Gas optimization |
| `CI_CD_SETUP.md` | CI/CD pipeline docs |
| `CHANGELOG.md` | Version history |

### Key Components

| Component | Location |
|-----------|----------|
| Transaction History | `frontend/src/components/TransactionHistory.js` |
| Admin Panel | `frontend/src/components/AdminPanel.js` |
| Error Boundary | `frontend/src/components/ErrorBoundary.js` |
| Smart Contracts | `contracts/contracts/` |
| Tests | `contracts/test/` |

---

## 📊 Quick Commands

### Testing

```bash
# Run all tests
npm test

# Run with gas reporting
REPORT_GAS=true npm test

# Check contract sizes
CONTRACT_SIZER=true npx hardhat compile

# Run specific test file
npx hardhat test test/DiceRoll.test.js
```

### Development

```bash
# Compile contracts
npx hardhat compile

# Clean build
npx hardhat clean

# Run local node
npx hardhat node

# Open console
npx hardhat console --network localhost
```

### Deployment

```bash
# Deploy locally
npx hardhat run scripts/deploy-and-config.js --network localhost

# Deploy to testnet
npx hardhat run scripts/deploy-and-config.js --network baseGoerli

# Verify contract
npx hardhat verify --network baseGoerli 0xADDRESS CONSTRUCTOR_ARGS
```

---

## 🎯 What to Test

### Game Functions
- [ ] DiceRoll: Bet on 1-6
- [ ] CoinFlip: Heads or tails
- [ ] Roulette: Red/Black/Number
- [ ] Baccarat: Player/Banker/Tie
- [ ] Blackjack: Hit/Stand
- [ ] Slots: Spin reels

### Admin Functions
- [ ] Pause a contract
- [ ] Unpause a contract
- [ ] Set minimum bet
- [ ] Withdraw funds
- [ ] View statistics

### Frontend Features
- [ ] Transaction history
- [ ] Filter transactions
- [ ] Export to CSV
- [ ] Admin panel access
- [ ] Multi-language toggle

---

## 🆘 Quick Troubleshooting

### Issue: Tests Failing

```bash
cd contracts
rm -rf node_modules package-lock.json
npm install
npm test
```

### Issue: Frontend Won't Start

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Issue: Deployment Fails

1. Check `.env` file exists in `contracts/`
2. Check private key has no `0x` prefix
3. Check wallet has testnet ETH
4. Try again

### Issue: MetaMask Connection

1. Reset MetaMask account:
   - Settings > Advanced > Reset Account
2. Refresh page
3. Connect again

---

## 📱 Network Configuration

### Base Goerli Testnet

Add to MetaMask:

- **Network Name**: Base Goerli
- **RPC URL**: https://goerli.base.org
- **Chain ID**: 84531
- **Symbol**: ETH
- **Explorer**: https://goerli.basescan.org

---

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Tests passing (200+)
- [ ] Contracts compile
- [ ] Local deployment works
- [ ] Frontend connects
- [ ] Can place bets
- [ ] Transactions confirm
- [ ] Admin panel accessible
- [ ] Transaction history loads

---

## 🔥 Quick Tips

1. **Always run tests** before deploying
2. **Check gas costs** with REPORT_GAS=true
3. **Use testnet** before mainnet
4. **Backup private keys** securely
5. **Document** any changes
6. **Test admin functions** on testnet first
7. **Monitor** transactions on BaseScan
8. **Keep** `.env` files out of git

---

## 📞 Need Help?

### Documentation
- Read `MISSION_ACCOMPLISHED.md` for complete overview
- Check `TESTNET_DEPLOYMENT_GUIDE.md` for deployment
- Review `GAS_OPTIMIZATION_GUIDE.md` for optimization

### Resources
- Hardhat Docs: https://hardhat.org
- Base Docs: https://docs.base.org
- OpenZeppelin: https://docs.openzeppelin.com

### Support
- GitHub Issues
- Team chat
- Development lead

---

**🎉 Everything is ready! Choose your option and start building! 🚀**

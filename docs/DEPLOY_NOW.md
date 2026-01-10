# 🚀 DEPLOY TO TESTNET NOW - Quick Commands

## ⚡ 3-MINUTE SETUP

### 1. Get Testnet ETH (2 min)
Visit: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- Connect wallet
- Request 0.5 ETH
- Wait for confirmation

### 2. Setup Environment (1 min)
```bash
cd contracts
cp .env.example .env
```

Edit `.env`:
```env
PRIVATE_KEY=your_private_key_without_0x
BASESCAN_API_KEY=your_basescan_api_key
```

**Get Private Key**: MetaMask → Account Details → Export Private Key  
**Get API Key**: https://basescan.org/myapikey

---

## 🚀 DEPLOY (One Command)

```bash
cd contracts
npx hardhat run scripts/deploy-and-config.js --network baseGoerli
```

**Time**: 5-10 minutes  
**Cost**: FREE (testnet)

**Save the contract addresses that appear!**

---

## ✅ VERIFY CONTRACTS

After deployment, verify each contract:

```bash
# Replace <ADDRESS> with actual addresses from deployment

# 1. Token
npx hardhat verify --network baseGoerli <TOKEN_ADDRESS> "Tanzanian Shilling Stablecoin" "TZS" <YOUR_ADDRESS>

# 2. DiceRoll
npx hardhat verify --network baseGoerli <DICEROLL_ADDRESS> <TOKEN_ADDRESS>

# 3. CoinFlip
npx hardhat verify --network baseGoerli <COINFLIP_ADDRESS> <TOKEN_ADDRESS>

# 4. Roulette
npx hardhat verify --network baseGoerli <ROULETTE_ADDRESS> <TOKEN_ADDRESS>

# 5. Baccarat
npx hardhat verify --network baseGoerli <BACCARAT_ADDRESS> <TOKEN_ADDRESS>

# 6. Blackjack
npx hardhat verify --network baseGoerli <BLACKJACK_ADDRESS> <TOKEN_ADDRESS>

# 7. Slots
npx hardhat verify --network baseGoerli <SLOTS_ADDRESS> <TOKEN_ADDRESS>

# 8. PredictionMarkets
npx hardhat verify --network baseGoerli <PREDICTIONMARKETS_ADDRESS> <TOKEN_ADDRESS>
```

---

## 🌐 START FRONTEND

```bash
cd frontend
npm start
```

Opens at: http://localhost:3000

---

## 🎯 KEY INFO

### Base Goerli Network
- **Chain ID**: 84531
- **RPC**: https://goerli.base.org
- **Explorer**: https://goerli.basescan.org
- **Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet

### Add to MetaMask
1. Networks → Add Network
2. Enter details above
3. Save

---

## ✅ TEST CHECKLIST

After deployment:
- [ ] Check token balance (should have 1M TZS)
- [ ] Approve tokens for a game
- [ ] Place a test bet
- [ ] Check transaction on BaseScan
- [ ] Verify all contracts show verified ✅ on BaseScan

---

## 🐛 QUICK FIXES

**"Insufficient funds"** → Get more testnet ETH  
**"Nonce too high"** → Reset MetaMask account  
**"Verification failed"** → Check constructor args match  

---

## 📞 FULL GUIDE

See `TESTNET_DEPLOYMENT_CHECKLIST.md` for complete instructions.

---

**Ready? Run the deploy command above! 🚀**

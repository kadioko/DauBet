# 🚀 Deploy to Base Sepolia Testnet - Quick Guide

**Updated for Base Sepolia** (Base's new testnet as of October 2024)

---

## ⚡ QUICK DEPLOYMENT

### **1. Get Testnet ETH** (2 minutes)

**Option A: Base Sepolia Faucet (Recommended)**
- Visit: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
- Connect wallet
- Request 0.5 ETH
- Wait 1-2 minutes

**Option B: Bridge from Ethereum Sepolia**
1. Get Sepolia ETH: https://sepoliafaucet.com/
2. Bridge to Base: https://bridge.base.org/
3. Select Sepolia → Base Sepolia

**Option C: Alternative Faucets**
- https://www.alchemy.com/faucets/base-sepolia
- https://faucet.quicknode.com/base/sepolia

---

### **2. Setup Environment** (1 minute)

```bash
cd contracts
cp .env.example .env
```

Edit `.env`:
```env
PRIVATE_KEY=your_private_key_without_0x
BASESCAN_API_KEY=your_basescan_api_key
```

**Get Keys**:
- **Private Key**: MetaMask → Account Details → Export Private Key
- **API Key**: https://basescan.org/myapikey

⚠️ **Use testnet-only wallet!**

---

### **3. Add Base Sepolia to MetaMask**

| Setting | Value |
|---------|-------|
| **Network Name** | Base Sepolia |
| **RPC URL** | `https://sepolia.base.org` |
| **Chain ID** | `84532` |
| **Currency Symbol** | ETH |
| **Block Explorer** | `https://sepolia.basescan.org` |

---

### **4. Deploy Contracts** (5-10 minutes)

```bash
cd contracts
npx hardhat run scripts/deploy-and-config.js --network baseSepolia
```

**What happens**:
- ✅ Deploys all 9 contracts
- ✅ Mints 1,000,000 TZS tokens
- ✅ Creates frontend config
- ✅ Saves contract addresses

**Cost**: FREE (testnet ETH)

---

### **5. Verify Contracts** (10 minutes)

After deployment, verify each contract:

```bash
# Replace <ADDRESS> with actual addresses from deployment output

# 1. TanzanianStablecoin
npx hardhat verify --network baseSepolia <TOKEN_ADDRESS> "Tanzanian Shilling Stablecoin" "TZS" <YOUR_ADDRESS>

# 2. DiceRoll
npx hardhat verify --network baseSepolia <DICEROLL_ADDRESS> <TOKEN_ADDRESS>

# 3. CoinFlip
npx hardhat verify --network baseSepolia <COINFLIP_ADDRESS> <TOKEN_ADDRESS>

# 4. Roulette
npx hardhat verify --network baseSepolia <ROULETTE_ADDRESS> <TOKEN_ADDRESS>

# 5. Baccarat
npx hardhat verify --network baseSepolia <BACCARAT_ADDRESS> <TOKEN_ADDRESS>

# 6. Blackjack
npx hardhat verify --network baseSepolia <BLACKJACK_ADDRESS> <TOKEN_ADDRESS>

# 7. Slots
npx hardhat verify --network baseSepolia <SLOTS_ADDRESS> <TOKEN_ADDRESS>

# 8. PredictionMarkets
npx hardhat verify --network baseSepolia <PREDICTIONMARKETS_ADDRESS> <TOKEN_ADDRESS>
```

---

### **6. Test Your Deployment**

```bash
cd frontend
npm start
```

1. Open http://localhost:3000
2. Connect MetaMask (Base Sepolia network)
3. Check TZS balance (should have 1M)
4. Approve tokens for a game
5. Place a test bet
6. Verify on BaseScan

---

## 🎯 BASE SEPOLIA NETWORK INFO

### **Network Details**

| Parameter | Value |
|-----------|-------|
| **Network Name** | Base Sepolia |
| **Chain ID** | 84532 |
| **RPC URL** | https://sepolia.base.org |
| **Currency** | ETH (testnet) |
| **Block Explorer** | https://sepolia.basescan.org |
| **Faucet** | https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet |

### **Why Base Sepolia?**

✅ **Current Testnet** - Base's official testnet (as of Oct 2024)  
✅ **Active Support** - Goerli is being deprecated  
✅ **Better Stability** - More reliable than Goerli  
✅ **Aligned with Ethereum** - Uses Sepolia like Ethereum  

---

## 📋 DEPLOYMENT CHECKLIST

Before deploying:
- [ ] Have testnet ETH in wallet (0.5+ ETH)
- [ ] `.env` file configured with private key
- [ ] `.env` file configured with BaseScan API key
- [ ] Base Sepolia network added to MetaMask
- [ ] Using testnet-only wallet (NOT mainnet!)

After deploying:
- [ ] All 9 contracts deployed successfully
- [ ] Contract addresses saved
- [ ] All contracts verified on BaseScan
- [ ] Frontend connects to contracts
- [ ] Can place test bets
- [ ] Transactions visible on BaseScan

---

## 🔍 VERIFY DEPLOYMENT

Check your contracts on BaseScan:

```
Token: https://sepolia.basescan.org/address/<TOKEN_ADDRESS>
DiceRoll: https://sepolia.basescan.org/address/<DICEROLL_ADDRESS>
CoinFlip: https://sepolia.basescan.org/address/<COINFLIP_ADDRESS>
... etc
```

Each should show:
- ✅ Green checkmark (verified)
- ✅ Contract source code visible
- ✅ Read/Write functions available

---

## 🧪 TEST SCENARIOS

### **Basic Test Flow**
1. Check TZS balance: `balanceOf(your_address)`
2. Approve DiceRoll: `approve(diceroll_address, 100 TZS)`
3. Place bet: `bet(3, 10 TZS)` - guess number 3
4. Check result on BaseScan
5. Verify balance changed

### **Full Platform Test**
- [ ] DiceRoll game works
- [ ] CoinFlip game works
- [ ] Roulette game works
- [ ] Baccarat game works
- [ ] Blackjack game works
- [ ] Slots game works
- [ ] Create prediction market
- [ ] Place bet on market
- [ ] Admin pause/unpause works

---

## 💰 ESTIMATED COSTS

| Action | Gas | Cost (Testnet) |
|--------|-----|----------------|
| Deploy Token | ~1,500,000 | FREE |
| Deploy Games (7) | ~6,000,000 | FREE |
| Deploy Markets | ~3,000,000 | FREE |
| **Total Deployment** | ~12M gas | **FREE** |
| Token Approval | ~50,000 | FREE |
| Place Bet | ~150,000 | FREE |

**On mainnet, this would cost ~$50-100 USD**

---

## 🐛 TROUBLESHOOTING

### "Insufficient funds"
**Fix**: Get more testnet ETH from faucet

### "Network not found"
**Fix**: Make sure you're using `--network baseSepolia` (not baseGoerli)

### "Invalid nonce"
**Fix**: Reset MetaMask account (Settings → Advanced → Reset Account)

### "Verification failed"
**Fix**: Ensure constructor arguments match exactly:
```bash
# Token needs 3 args: name, symbol, owner
npx hardhat verify --network baseSepolia <ADDRESS> "Tanzanian Shilling Stablecoin" "TZS" <OWNER>

# Games need 1 arg: token address
npx hardhat verify --network baseSepolia <ADDRESS> <TOKEN_ADDRESS>
```

### "Cannot connect to RPC"
**Fix**: Try alternative RPC:
- `https://base-sepolia.blockpi.network/v1/rpc/public`
- `https://base-sepolia-rpc.publicnode.com`

---

## 📊 WHAT GETS DEPLOYED

### **9 Smart Contracts**

1. **TanzanianStablecoin (TZS)** - ERC20 betting token
   - Max supply: 1 billion
   - Initial mint: 1 million to deployer
   - Pausable & burnable

2. **DiceRoll** - Guess number 1-6
   - Min bet: 1 TZS
   - Payout: 5x on win

3. **CoinFlip** - Heads or tails
   - Min bet: 1 TZS
   - Payout: 2x on win

4. **Roulette** - Red/black/number betting
   - Min bet: 1 TZS
   - Payouts: 2x (color), 35x (number)

5. **Baccarat** - Player/banker/tie
   - Min bet: 1 TZS
   - Classic baccarat rules

6. **Blackjack** - 21 card game
   - Min bet: 1 TZS
   - Hit/stand mechanics

7. **Slots** - Slot machine
   - Min bet: 1 TZS
   - Multiple winning combinations

8. **SportsBetting** - Sports betting platform
   - Create games
   - Place bets
   - Resolve outcomes

9. **PredictionMarkets** - Prediction markets
   - Create markets
   - Multiple outcomes
   - Share-based betting

---

## 🎉 SUCCESS CRITERIA

Your deployment is successful when:

- [x] All 9 contracts deployed to Base Sepolia
- [x] All contracts verified on BaseScan
- [x] You have 1,000,000 TZS tokens
- [x] Frontend connects to contracts
- [x] Can approve tokens
- [x] Can place test bets
- [x] Transactions confirm on BaseScan
- [x] No critical errors

---

## 🚀 READY TO DEPLOY?

Run these commands:

```bash
# 1. Navigate to contracts
cd d:\projects\daubet\contracts

# 2. Ensure .env is configured
# (Edit with your private key and API key)

# 3. Deploy to Base Sepolia
npx hardhat run scripts/deploy-and-config.js --network baseSepolia

# 4. Save the contract addresses that appear!

# 5. Verify contracts (use addresses from step 3)
npx hardhat verify --network baseSepolia <ADDRESS> <ARGS>

# 6. Start frontend
cd ../frontend
npm start
```

---

## 📞 IMPORTANT LINKS

- **Base Sepolia Faucet**: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
- **BaseScan (Sepolia)**: https://sepolia.basescan.org
- **Base Bridge**: https://bridge.base.org/
- **Base Docs**: https://docs.base.org/
- **Get API Key**: https://basescan.org/myapikey

---

## ⚠️ MIGRATION NOTE

**If you previously deployed to Base Goerli:**

Base Goerli is being deprecated. You should:
1. ✅ Redeploy to Base Sepolia (this guide)
2. ✅ Update frontend to use new addresses
3. ✅ Test everything on Sepolia
4. ❌ Don't rely on Goerli deployments

**The config now supports both networks**, but use Sepolia for new deployments.

---

**Good luck with your deployment! 🎉**

**Questions?** Check the full guide in `TESTNET_DEPLOYMENT_CHECKLIST.md`

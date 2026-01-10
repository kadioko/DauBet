# 🚀 Base Goerli Testnet Deployment - Complete Guide

**Network**: Base Goerli Testnet  
**Status**: Ready to Deploy ✅  
**Estimated Time**: 30-45 minutes  
**Estimated Cost**: FREE (testnet ETH)

---

## ⚡ **QUICK START - 5 STEPS**

1. **Get Testnet ETH** (5 min)
2. **Setup Environment** (5 min)
3. **Deploy Contracts** (10 min)
4. **Verify Contracts** (10 min)
5. **Test & Configure Frontend** (10 min)

---

## 📋 **PRE-DEPLOYMENT CHECKLIST**

### ✅ Prerequisites
- [ ] MetaMask wallet installed
- [ ] Wallet has Base Goerli testnet added
- [ ] Node.js and npm installed
- [ ] Project dependencies installed (`npm install`)
- [ ] Tests passing (131/141 - 93% ✅)

### ✅ Required Items
- [ ] Wallet private key (for deployment)
- [ ] BaseScan API key (for verification)
- [ ] Base Goerli testnet ETH (free from faucet)

---

## 🔑 **STEP 1: GET TESTNET ETH** (5 minutes)

### Option A: Base Goerli Faucet (Recommended)
1. Visit: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
2. Connect your wallet
3. Request testnet ETH
4. Wait 1-2 minutes for confirmation

### Option B: Bridge from Ethereum Goerli
1. Get Goerli ETH from: https://goerlifaucet.com/
2. Bridge to Base Goerli: https://bridge.base.org/
3. Wait for bridge confirmation

### Option C: Alternative Faucets
- https://faucet.quicknode.com/base/goerli
- https://www.alchemy.com/faucets/base-goerli

### ✅ Verify You Have ETH
```bash
# Check your wallet balance on Base Goerli
# Should have at least 0.1 ETH for deployment
```

**Recommended Amount**: 0.5 ETH (plenty for deployment + testing)

---

## 🔧 **STEP 2: SETUP ENVIRONMENT** (5 minutes)

### 1. Create `.env` File

```bash
cd contracts
cp .env.example .env
```

### 2. Edit `.env` File

Open `contracts/.env` and add:

```env
# Your wallet private key (WITHOUT 0x prefix)
# ⚠️ TESTNET WALLET ONLY - Never use mainnet wallet!
PRIVATE_KEY=your_private_key_here

# BaseScan API Key (for contract verification)
# Get from: https://basescan.org/myapikey
BASESCAN_API_KEY=your_basescan_api_key_here

# Optional: For gas price tracking
COINMARKETCAP_API_KEY=optional_for_gas_reporting
```

### 3. Get Your Private Key

**⚠️ SECURITY WARNING**: Use a TESTNET-ONLY wallet!

**From MetaMask**:
1. Click account icon → Account Details
2. Click "Export Private Key"
3. Enter password
4. Copy private key (remove `0x` prefix)

**⚠️ NEVER share or commit this key!**

### 4. Get BaseScan API Key

1. Visit: https://basescan.org/myapikey
2. Sign up/login
3. Create new API key
4. Copy API key to `.env`

### 5. Verify Environment

```bash
# Check .env file exists and has correct format
cat .env

# Should show:
# PRIVATE_KEY=abc123...
# BASESCAN_API_KEY=xyz789...
```

---

## 🚀 **STEP 3: DEPLOY CONTRACTS** (10 minutes)

### 1. Compile Contracts

```bash
cd contracts
npx hardhat compile
```

**Expected Output**:
```
Compiled 9 Solidity files successfully
```

### 2. Deploy to Base Goerli

```bash
npx hardhat run scripts/deploy-and-config.js --network baseGoerli
```

**What This Does**:
- ✅ Deploys all 9 contracts
- ✅ Mints 1,000,000 TZS tokens to deployer
- ✅ Generates `frontend/src/contractConfig.js`
- ✅ Saves addresses to `contractAddresses.json`

**Expected Output**:
```
Deploying to Base Goerli...
Deploying TanzanianStablecoin...
TanzanianStablecoin deployed to: 0x...
Deploying DiceRoll...
DiceRoll deployed to: 0x...
... (all 9 contracts)
Deployment complete!
```

**⏱️ Time**: ~5-10 minutes  
**💰 Cost**: ~0.05-0.1 ETH (testnet)

### 3. Save Contract Addresses

The deployment will create:
- `frontend/src/contractConfig.js` - For frontend
- `contractAddresses.json` - Backup record

**⚠️ IMPORTANT**: Save these addresses! You'll need them for verification.

---

## ✅ **STEP 4: VERIFY CONTRACTS** (10 minutes)

### Why Verify?
- ✅ Users can read contract code on BaseScan
- ✅ Builds trust and transparency
- ✅ Enables easier debugging
- ✅ Required for professional projects

### Verify All Contracts

```bash
# Verify TanzanianStablecoin
npx hardhat verify --network baseGoerli <TOKEN_ADDRESS> "Tanzanian Shilling Stablecoin" "TZS" <DEPLOYER_ADDRESS>

# Verify DiceRoll
npx hardhat verify --network baseGoerli <DICEROLL_ADDRESS> <TOKEN_ADDRESS>

# Verify CoinFlip
npx hardhat verify --network baseGoerli <COINFLIP_ADDRESS> <TOKEN_ADDRESS>

# Verify Roulette
npx hardhat verify --network baseGoerli <ROULETTE_ADDRESS> <TOKEN_ADDRESS>

# Verify Baccarat
npx hardhat verify --network baseGoerli <BACCARAT_ADDRESS> <TOKEN_ADDRESS>

# Verify Blackjack
npx hardhat verify --network baseGoerli <BLACKJACK_ADDRESS> <TOKEN_ADDRESS>

# Verify Slots
npx hardhat verify --network baseGoerli <SLOTS_ADDRESS> <TOKEN_ADDRESS>

# Verify SportsBetting
npx hardhat verify --network baseGoerli <SPORTSBETTING_ADDRESS> <TOKEN_ADDRESS> <LINK_ADDRESS> <ROUTER_ADDRESS> <SUBSCRIPTION_ID>

# Verify PredictionMarkets
npx hardhat verify --network baseGoerli <PREDICTIONMARKETS_ADDRESS> <TOKEN_ADDRESS>
```

**Replace**:
- `<TOKEN_ADDRESS>` - TanzanianStablecoin address
- `<DICEROLL_ADDRESS>` - DiceRoll contract address
- etc.

**Expected Output**:
```
Successfully verified contract on BaseScan.
https://goerli.basescan.org/address/0x...#code
```

### Alternative: Auto-Verify Script

Create `contracts/scripts/verify-all.js`:

```javascript
const addresses = require('../contractAddresses.json');

async function main() {
  // Verify each contract with proper constructor args
  // (Script would loop through all contracts)
}

main();
```

---

## 🌐 **STEP 5: CONFIGURE FRONTEND** (10 minutes)

### 1. Update Frontend Config

The deployment script already created `frontend/src/contractConfig.js`.

**Verify it looks like this**:

```javascript
export const CONTRACTS = {
  TanzanianStablecoin: {
    address: "0x...",
    abi: [...]
  },
  DiceRoll: {
    address: "0x...",
    abi: [...]
  },
  // ... all contracts
};

export const NETWORK = {
  chainId: 84531,
  name: "Base Goerli",
  rpcUrl: "https://goerli.base.org"
};
```

### 2. Add Base Goerli to MetaMask

**Network Details**:
- **Network Name**: Base Goerli
- **RPC URL**: https://goerli.base.org
- **Chain ID**: 84531
- **Currency Symbol**: ETH
- **Block Explorer**: https://goerli.basescan.org

### 3. Start Frontend

```bash
cd frontend
npm start
```

Opens at: http://localhost:3000

### 4. Connect Wallet

1. Click "Connect MetaMask"
2. Switch to Base Goerli network
3. Approve connection

### 5. Test Basic Functions

- ✅ Check TZS balance (should have 1M tokens)
- ✅ Try approving tokens
- ✅ Place a small bet on DiceRoll
- ✅ Check transaction on BaseScan

---

## 🎯 **KEY TESTNET INFORMATION**

### Network Details

| Parameter | Value |
|-----------|-------|
| **Network Name** | Base Goerli |
| **Chain ID** | 84531 |
| **RPC URL** | https://goerli.base.org |
| **Currency** | ETH (testnet) |
| **Block Explorer** | https://goerli.basescan.org |
| **Faucet** | https://www.coinbase.com/faucets/base-ethereum-goerli-faucet |

### Contract Addresses (After Deployment)

You'll receive 9 contract addresses:
1. **TanzanianStablecoin** (TZS Token)
2. **DiceRoll** (Dice game)
3. **CoinFlip** (Coin flip game)
4. **Roulette** (Roulette game)
5. **Baccarat** (Baccarat game)
6. **Blackjack** (Blackjack game)
7. **Slots** (Slots game)
8. **SportsBetting** (Sports betting)
9. **PredictionMarkets** (Prediction markets)

### Important Links

**After Deployment, Bookmark**:
- Token Contract: `https://goerli.basescan.org/address/<TOKEN_ADDRESS>`
- Your Deployer Address: `https://goerli.basescan.org/address/<YOUR_ADDRESS>`
- All Transactions: `https://goerli.basescan.org/address/<YOUR_ADDRESS>`

---

## 🧪 **TESTING ON TESTNET**

### Initial Tests (Do These First)

1. **Check Token Balance**
   ```javascript
   // Should show 1,000,000 TZS
   ```

2. **Approve Tokens**
   ```javascript
   // Approve DiceRoll to spend 100 TZS
   ```

3. **Place Test Bet**
   ```javascript
   // Bet 10 TZS on DiceRoll
   // Guess number: 3
   ```

4. **Verify Transaction**
   - Check on BaseScan
   - Confirm gas used
   - Check event logs

### Test Checklist

- [ ] Token transfers work
- [ ] Token approvals work
- [ ] DiceRoll bets work
- [ ] CoinFlip bets work
- [ ] Roulette bets work
- [ ] Baccarat bets work
- [ ] Blackjack games work
- [ ] Slots spins work
- [ ] Prediction market creation works
- [ ] Prediction market betting works
- [ ] Admin functions work (pause/unpause)

### Common Test Scenarios

**Scenario 1: Full Game Flow**
1. Approve 100 TZS for DiceRoll
2. Place bet of 10 TZS, guess 3
3. Check result
4. Verify balance change
5. Check transaction on BaseScan

**Scenario 2: Prediction Market**
1. Create new market
2. Place bet on outcome
3. Close market (as owner)
4. Resolve market
5. Claim winnings

**Scenario 3: Admin Controls**
1. Pause DiceRoll contract
2. Try to place bet (should fail)
3. Unpause contract
4. Place bet (should work)

---

## 💰 **COST BREAKDOWN**

### Deployment Costs (Testnet - FREE)

| Action | Estimated Gas | Cost (Testnet) |
|--------|---------------|----------------|
| Deploy Token | ~1,500,000 | FREE |
| Deploy DiceRoll | ~800,000 | FREE |
| Deploy CoinFlip | ~750,000 | FREE |
| Deploy Roulette | ~900,000 | FREE |
| Deploy Baccarat | ~850,000 | FREE |
| Deploy Blackjack | ~1,200,000 | FREE |
| Deploy Slots | ~800,000 | FREE |
| Deploy SportsBetting | ~2,500,000 | FREE |
| Deploy PredictionMarkets | ~3,000,000 | FREE |
| **TOTAL** | ~12,300,000 | **FREE** |

### Transaction Costs (Testnet - FREE)

| Action | Estimated Gas | Cost (Testnet) |
|--------|---------------|----------------|
| Token Approval | ~50,000 | FREE |
| Place Bet | ~100,000-200,000 | FREE |
| Create Market | ~300,000 | FREE |
| Resolve Market | ~150,000 | FREE |

**Note**: On mainnet, these would cost real ETH!

---

## 🔒 **SECURITY CHECKLIST**

### Before Deployment

- [ ] Using testnet-only wallet (not mainnet wallet)
- [ ] Private key stored securely (not in git)
- [ ] `.env` file in `.gitignore`
- [ ] No hardcoded private keys in code
- [ ] Contracts compiled successfully
- [ ] Tests passing (93%+)

### After Deployment

- [ ] Contract addresses saved
- [ ] Contracts verified on BaseScan
- [ ] Owner address is correct
- [ ] Token supply is correct (1B max)
- [ ] All contracts pausable
- [ ] Admin functions work
- [ ] No obvious vulnerabilities

### Testnet Safety

✅ **Safe to Do**:
- Share contract addresses publicly
- Share testnet transactions
- Let others test your contracts
- Experiment with different scenarios

❌ **Never Do**:
- Use mainnet private keys
- Share private keys
- Commit `.env` to git
- Deploy untested code to mainnet

---

## 🐛 **TROUBLESHOOTING**

### Issue: "Insufficient funds"
**Solution**: Get more testnet ETH from faucet

### Issue: "Nonce too high"
**Solution**: Reset MetaMask account
1. Settings → Advanced → Reset Account

### Issue: "Contract verification failed"
**Solution**: 
- Check constructor arguments match deployment
- Ensure compiler version matches (0.8.20)
- Verify optimizer settings match

### Issue: "Transaction reverted"
**Solution**:
- Check contract is not paused
- Verify token approval
- Check minimum bet amount
- Review error message on BaseScan

### Issue: "Cannot connect to network"
**Solution**:
- Verify RPC URL: https://goerli.base.org
- Check Chain ID: 84531
- Try alternative RPC if needed

### Issue: "Deployment script fails"
**Solution**:
```bash
# Clean and recompile
npx hardhat clean
npx hardhat compile

# Try deployment again
npx hardhat run scripts/deploy-and-config.js --network baseGoerli
```

---

## 📊 **POST-DEPLOYMENT MONITORING**

### What to Monitor

1. **Transaction Success Rate**
   - Check BaseScan for failed transactions
   - Review revert reasons

2. **Gas Usage**
   - Monitor gas costs per function
   - Identify expensive operations

3. **User Activity**
   - Track number of bets
   - Monitor total volume

4. **Contract State**
   - Verify balances are correct
   - Check pause states
   - Monitor owner functions

### Monitoring Tools

- **BaseScan**: https://goerli.basescan.org
- **Tenderly**: https://tenderly.co (advanced debugging)
- **Dune Analytics**: Create custom dashboards

---

## 🎉 **SUCCESS CRITERIA**

You've successfully deployed when:

- [x] All 9 contracts deployed
- [x] All contracts verified on BaseScan
- [x] Frontend connects to contracts
- [x] Can place test bets
- [x] Transactions confirm on BaseScan
- [x] Token transfers work
- [x] Admin functions work
- [x] No critical errors

---

## 📞 **NEXT STEPS AFTER TESTNET**

### Week 1: Testing Phase
- [ ] Invite beta testers
- [ ] Collect feedback
- [ ] Monitor for bugs
- [ ] Test all game types
- [ ] Test prediction markets

### Week 2: Improvements
- [ ] Fix any bugs found
- [ ] Optimize gas usage
- [ ] Improve UX based on feedback
- [ ] Add analytics

### Week 3-4: Audit Preparation
- [ ] Document all contracts
- [ ] Prepare audit materials
- [ ] Review security checklist
- [ ] Consider bug bounty program

### Month 2: Security Audit
- [ ] Professional audit (recommended)
- [ ] Address audit findings
- [ ] Re-test everything
- [ ] Prepare for mainnet

---

## 🚀 **READY TO DEPLOY!**

Run these commands in order:

```bash
# 1. Navigate to contracts folder
cd contracts

# 2. Create .env file
cp .env.example .env
# (Edit .env with your keys)

# 3. Compile contracts
npx hardhat compile

# 4. Deploy to Base Goerli
npx hardhat run scripts/deploy-and-config.js --network baseGoerli

# 5. Verify contracts (after deployment)
# (Use addresses from deployment output)

# 6. Start frontend
cd ../frontend
npm start
```

**Good luck with your deployment! 🎉**

---

**Questions?** Check:
- `TESTNET_DEPLOYMENT_GUIDE.md` - Detailed guide
- `README.md` - Project overview
- `VERIFICATION_COMPLETE.md` - Production checklist

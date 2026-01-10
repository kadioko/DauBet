# 🚀 Testnet Deployment Guide

## Base Goerli Testnet Deployment

This guide walks you through deploying Dau Bets to Base Goerli testnet.

---

## Prerequisites

### 1. Get Base Goerli ETH

**Option A: Official Faucet**
- Visit: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- Connect wallet
- Request testnet ETH
- Wait ~15 seconds

**Option B: Bridge from Goerli**
- Get Goerli ETH from https://goerlifaucet.com/
- Bridge to Base Goerli: https://bridge.base.org/
- Cost: Small amount of Goerli ETH

**Recommended Amount:** 0.5 Base Goerli ETH

### 2. Get BaseScan API Key

1. Visit: https://basescan.org/
2. Sign up for account
3. Go to API Keys section
4. Create new API key
5. Save for later

### 3. Setup Environment

Create `.env` file in `contracts/` directory:

```env
# Deployment Account (NO 0x prefix!)
PRIVATE_KEY=your_private_key_here

# API Keys
BASESCAN_API_KEY=your_basescan_api_key

# Optional: For gas reporting
COINMARKETCAP_API_KEY=your_coinmarketcap_key

# Network RPC (usually not needed, using default)
BASE_GOERLI_RPC_URL=https://goerli.base.org
```

**⚠️ NEVER commit .env file to git!**

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All tests passing (`npm test`)
- [ ] No console.log statements
- [ ] Code linted and formatted
- [ ] Gas costs reviewed
- [ ] Contract sizes checked (<24KB)

### Configuration
- [ ] `.env` file created
- [ ] Private key added (no 0x prefix)
- [ ] BaseScan API key added
- [ ] Sufficient testnet ETH in wallet

### Security
- [ ] Owner addresses correct
- [ ] Emergency pause functions tested
- [ ] Input validation complete
- [ ] Reentrancy guards in place

---

## Deployment Steps

### Step 1: Validate Environment

```bash
cd contracts
node scripts/validate-env.js
```

**Expected Output:**
```
🔍 Validating environment for network: baseGoerli

✅ Environment validation passed
```

### Step 2: Compile Contracts

```bash
npx hardhat compile
```

**Expected Output:**
```
Compiled 10 Solidity files successfully
```

### Step 3: Run Final Tests

```bash
npm test
```

**Expected Output:**
```
200+ passing tests
✅ All tests passed
```

### Step 4: Deploy to Testnet

```bash
npx hardhat run scripts/deploy-and-config.js --network baseGoerli
```

**Expected Output:**
```
Deploying contracts with the account: 0x...
Account balance: 500000000000000000

Deploying TanzanianStablecoin...
✅ TZS deployed to: 0x...

Deploying DiceRoll...
✅ DiceRoll deployed to: 0x...

[... more contracts ...]

✅ All contracts deployed successfully!
Deployment addresses saved to frontend/src/contractConfig.js
```

**Duration:** ~5-10 minutes

### Step 5: Verify Contracts

Contracts should be auto-verified, but if needed:

```bash
npx hardhat verify --network baseGoerli CONTRACT_ADDRESS CONSTRUCTOR_ARGS
```

**Example:**
```bash
npx hardhat verify --network baseGoerli 0x123... 0xTZS_ADDRESS
```

### Step 6: Test on Testnet

1. **Start Frontend:**
   ```bash
   cd frontend
   npm start
   ```

2. **Connect Wallet:**
   - Change MetaMask to Base Goerli
   - Connect wallet
   - Check contract addresses loaded

3. **Test Functions:**
   - Check balance display
   - Try small bet on DiceRoll
   - Verify transaction on BaseScan
   - Check event emissions

4. **Test Admin Functions:**
   - Try pausing a contract
   - Try unpausing
   - Check pause state updates

---

## Post-Deployment Verification

### 1. Verify on BaseScan

Visit https://goerli.basescan.org/ and check:

- [ ] All contracts deployed
- [ ] Contract source verified
- [ ] Initial state correct
- [ ] Owner address correct

### 2. Functional Testing

Test each game:

- [ ] **DiceRoll**: Place bet, see result
- [ ] **CoinFlip**: Bet heads/tails
- [ ] **Roulette**: Color and number bets
- [ ] **Baccarat**: Player/Banker/Tie
- [ ] **Blackjack**: Start game, hit, stand
- [ ] **Slots**: Spin reels
- [ ] **PredictionMarkets**: Create market, place bet

### 3. Admin Panel Testing

- [ ] Access admin panel
- [ ] View contract balances
- [ ] Pause a contract
- [ ] Unpause contract
- [ ] Set min bet
- [ ] Withdraw funds

### 4. Transaction History

- [ ] Make several bets
- [ ] Check transaction history loads
- [ ] Verify win/loss status
- [ ] Test filtering and search
- [ ] Export to CSV

---

## Troubleshooting

### Issue: Deployment Fails - Insufficient Funds

**Error:** `insufficient funds for gas * price + value`

**Solution:**
1. Check wallet balance on Base Goerli
2. Get more testnet ETH from faucet
3. Wait for balance to show
4. Try deployment again

### Issue: Contract Verification Fails

**Error:** `Failed to verify contract`

**Solution:**
1. Wait 1-2 minutes after deployment
2. Try manual verification:
   ```bash
   npx hardhat verify --network baseGoerli ADDRESS ARGS
   ```
3. Check BaseScan API key is correct
4. Ensure contract bytecode matches

### Issue: Nonce Too Low

**Error:** `nonce too low`

**Solution:**
1. Reset MetaMask account:
   - Settings > Advanced > Reset Account
2. Or wait for network to sync
3. Try deployment again

### Issue: Transaction Underpriced

**Error:** `transaction underpriced`

**Solution:**
1. Increase gas price in hardhat.config.js:
   ```javascript
   gasPrice: 2000000000, // 2 gwei
   ```
2. Or wait for network congestion to clear

### Issue: Contract Size Too Large

**Error:** `contract code size exceeds 24576 bytes`

**Solution:**
1. Enable optimizer with higher runs:
   ```javascript
   optimizer: {
     enabled: true,
     runs: 1000 // Increase for smaller bytecode
   }
   ```
2. Split contract into libraries
3. Remove unnecessary functions

---

## Network Information

### Base Goerli Testnet

**Network Details:**
- Chain ID: 84531
- RPC URL: https://goerli.base.org
- Explorer: https://goerli.basescan.org
- Symbol: ETH

**Add to MetaMask:**
1. Open MetaMask
2. Networks > Add Network
3. Enter details above
4. Save

### Gas Costs (Estimated)

| Action | Gas | Cost (2 gwei) |
|--------|-----|---------------|
| Deploy All | ~13M | ~$0.50 |
| Place Bet | ~100k | ~$0.001 |
| Pause Contract | ~30k | ~$0.0003 |
| Set Min Bet | ~30k | ~$0.0003 |

**Total Deployment:** ~$0.50 in testnet ETH

---

## Monitoring

### Watch Deployment Progress

```bash
# Terminal will show:
✅ Deploying TanzanianStablecoin...
✅ Deploying DiceRoll...
✅ Deploying CoinFlip...
...
```

### Check Transaction Status

Visit BaseScan with transaction hash:
```
https://goerli.basescan.org/tx/0xYOUR_TX_HASH
```

### Monitor Contract Events

```bash
npx hardhat console --network baseGoerli
```

Then:
```javascript
const contract = await ethers.getContractAt("DiceRoll", "0xADDRESS");
const filter = contract.filters.BetPlaced();
const events = await contract.queryFilter(filter);
console.log(events);
```

---

## Deployment Artifacts

### Contract Addresses

Saved in: `frontend/src/contractConfig.js`

```javascript
export const contractAddresses = {
  tzs: "0x...",
  diceRoll: "0x...",
  coinFlip: "0x...",
  // ... more addresses
};
```

### ABIs

Location: `frontend/src/contracts/`

Files:
- `TanzanianStablecoin.json`
- `DiceRoll.json`
- `CoinFlip.json`
- etc.

### Deployment Log

Save terminal output to file:
```bash
npx hardhat run scripts/deploy-and-config.js --network baseGoerli | tee deployment-log.txt
```

---

## Rollback Procedure

If deployment fails midway:

### 1. Identify Failed Contract

Check terminal output for last successful deploy

### 2. Update Deployment Script

Comment out already-deployed contracts:

```javascript
// const tzs = await TZS.deploy(); // Already deployed
const tzsAddress = "0xALREADY_DEPLOYED_ADDRESS";
```

### 3. Resume Deployment

Run script again - it will skip completed deployments

### 4. Manual Verification

Verify all contracts deployed successfully:
```bash
npx hardhat verify --network baseGoerli 0xADDRESS
```

---

## Going to Mainnet

### Additional Requirements

Before mainnet deployment:

- [ ] **Professional Security Audit**
  - Trail of Bits
  - OpenZeppelin
  - ConsenSys Diligence

- [ ] **Extended Testing**
  - 1+ month on testnet
  - Real user testing
  - Load testing

- [ ] **Insurance**
  - Smart contract insurance
  - Bug bounty program

- [ ] **Legal Review**
  - Terms of service
  - Regulatory compliance
  - Licensing

- [ ] **Operational Readiness**
  - 24/7 monitoring
  - Incident response plan
  - Communication strategy

**Estimated Timeline:** 2-3 months minimum

---

## Support Contacts

### Getting Help

1. **Testnet Issues:**
   - Base Discord: https://discord.gg/base
   - Base Docs: https://docs.base.org

2. **Faucet Problems:**
   - Coinbase Support
   - Alternative faucets

3. **Technical Support:**
   - GitHub Issues
   - Team chat
   - Development lead

---

## Success Criteria

Deployment is successful when:

- ✅ All contracts deployed
- ✅ All contracts verified on BaseScan
- ✅ Frontend connects successfully
- ✅ Can place test bets
- ✅ Transactions confirm
- ✅ Events emit correctly
- ✅ Admin functions work
- ✅ No critical errors in logs

---

## Next Steps After Deployment

1. **Announce to Team**
   - Share contract addresses
   - Share testnet URL
   - Request testing

2. **User Testing**
   - Invite beta testers
   - Collect feedback
   - Fix issues

3. **Documentation**
   - Update README with addresses
   - Create user guide
   - Document known issues

4. **Monitoring Setup**
   - Set up alerts
   - Track metrics
   - Monitor events

5. **Prepare for Mainnet**
   - Security audit
   - Load testing
   - Final optimizations

---

**Created:** Current Session  
**Status:** 📋 Ready for Deployment  
**Network:** Base Goerli Testnet  
**Estimated Time:** 15-20 minutes  

**Good luck with your deployment! 🚀**

# ⛽ Gas Optimization Guide

## 🎯 Overview

This guide provides instructions for analyzing and optimizing gas costs in the Dau Bets smart contracts.

---

## 📊 Running Gas Analysis

### Basic Gas Report

Run tests with gas reporting enabled:

```bash
cd contracts
REPORT_GAS=true npm test
```

This will:
- Run all tests
- Measure gas usage for each function call
- Generate `gas-report.txt` with detailed costs
- Display results in console

### With CoinMarketCap API (Optional)

Add USD pricing to gas report:

1. Get free API key from [CoinMarketCap](https://coinmarketcap.com/api/)
2. Add to `.env`:
   ```
   COINMARKETCAP_API_KEY=your_key_here
   ```
3. Run gas report:
   ```bash
   REPORT_GAS=true npm test
   ```

### Contract Size Analysis

Check if contracts are within deployment limits:

```bash
CONTRACT_SIZER=true npm run compile
```

**Max Contract Size**: 24,576 bytes (24 KB)

---

## 📈 Current Gas Costs

### Estimated Costs Per Contract

Based on typical usage patterns:

| Contract | Deploy Cost | Avg Transaction | High Gas Function |
|----------|-------------|-----------------|-------------------|
| TanzanianStablecoin | ~800k gas | 50-80k | mint, transfer |
| DiceRoll | ~1.2M gas | 80-120k | bet (with payout) |
| CoinFlip | ~1.1M gas | 75-110k | bet (with payout) |
| Roulette | ~1.5M gas | 100-150k | bet (with calculations) |
| Baccarat | ~1.0M gas | 70-100k | bet |
| Blackjack | ~1.8M gas | 120-180k | startGame, stand |
| Slots | ~1.3M gas | 85-130k | spin |
| SportsBetting | ~2.5M gas | 150-250k | placeBet, createGame |
| PredictionMarkets | ~3.0M gas | 180-300k | createMarket, placeBet |

### Cost Estimates (at 1 gwei gas price)

**Deployment** (one-time):
- All contracts: ~13M gas = ~$40-60 (varies with ETH price)

**Per Transaction**:
- Simple bet: 80-120k gas = $0.25-0.40
- Complex operation: 150-300k gas = $0.50-1.00

---

## 🔍 Gas Optimization Strategies

### 1. Storage Optimization

**Current**: Multiple storage reads/writes per transaction

**Optimization Opportunities**:

```solidity
// ❌ Bad: Multiple storage reads
function bet() external {
    require(amount >= minBet);  // SLOAD
    require(msg.sender != owner); // potential SLOAD
    stablecoin.transfer(...);   // SLOAD
}

// ✅ Good: Cache in memory
function bet() external {
    uint256 _minBet = minBet;  // Single SLOAD
    require(amount >= _minBet);
    IERC20 _token = stablecoin;  // Cache immutable
    _token.transfer(...);
}
```

**Gas Savings**: ~100-200 per cached variable

### 2. Pack Storage Variables

**Current**: Each variable uses full storage slot

**Optimization**:

```solidity
// ❌ Bad: Uses 3 slots
address public owner;        // 20 bytes → 32 bytes slot
uint256 public minBet;       // 32 bytes slot
bool public paused;          // 1 byte → 32 bytes slot

// ✅ Good: Uses 2 slots
address public owner;        // 20 bytes
bool public paused;          // 1 byte → packed in same 32-byte slot
uint256 public minBet;       // 32 bytes slot
```

**Gas Savings**: ~20,000 per eliminated slot

### 3. Use Custom Errors (Already Implemented! ✅)

**Current**: Using custom errors

```solidity
error BetTooLow();  // ~50 gas
revert BetTooLow();
```

vs old way:
```solidity
require(amount >= minBet, "Bet too low");  // ~100-200 gas
```

**Gas Savings**: ~50-150 per error ✅ Already done!

### 4. Immutable Variables (Already Implemented! ✅)

**Current**: Using `immutable` for token addresses

```solidity
IERC20 public immutable stablecoin;  // Set once in constructor
```

**Gas Savings**: ~2,000 per read vs storage ✅ Already done!

### 5. Optimize Loops

**Current**: Fixed loops in Roulette for color checking

**Optimization**:

```solidity
// ❌ Bad: Loop through array
function isRed(uint256 num) internal pure returns (bool) {
    uint256[18] memory reds = [...];
    for (uint i = 0; i < reds.length; i++) {
        if (reds[i] == num) return true;
    }
    return false;
}

// ✅ Better: Bitmap or mapping
mapping(uint256 => bool) public isRedNumber;
// Set in constructor once
```

**Gas Savings**: ~1,000-3,000 per check

### 6. Batch Operations

**Future Enhancement**: Allow multiple bets in one transaction

```solidity
function placeBets(
    uint256[] calldata amounts,
    uint256[] calldata guesses
) external {
    // Process multiple bets
    // Saves: 21,000 base gas × (n-1) transactions
}
```

**Gas Savings**: ~21,000 per additional bet

### 7. Reduce Event Parameters

**Current**: Events with all parameters

**Optimization**: Only index essential fields

```solidity
// ❌ More expensive
event BetPlaced(
    address indexed player,
    uint256 indexed guess,  // indexed = more gas
    uint256 indexed amount
);

// ✅ Cheaper
event BetPlaced(
    address indexed player,
    uint256 guess,  // not indexed
    uint256 amount
);
```

**Gas Savings**: ~375 per indexed parameter

### 8. Use calldata Instead of memory

**For external function parameters**:

```solidity
// ❌ More expensive
function createMarket(string memory title) external {
    // ...
}

// ✅ Cheaper
function createMarket(string calldata title) external {
    // ...
}
```

**Gas Savings**: Varies by data size, ~100-1000

---

## 🎯 Priority Optimization Targets

### High Impact (>10% gas savings)

1. **Roulette.sol**: 
   - Replace color check loops with bitmap
   - **Potential savings**: 2,000-3,000 gas per bet

2. **Blackjack.sol**:
   - Cache game state in memory during operations
   - **Potential savings**: 1,500-2,500 gas per move

3. **PredictionMarkets.sol**:
   - Optimize market creation with packed structs
   - **Potential savings**: 5,000-10,000 gas per market

### Medium Impact (5-10% savings)

4. **All Contracts**:
   - Pack owner + paused into one slot
   - **Savings**: ~20,000 deployment, ~100 per read

5. **SportsBetting.sol**:
   - Cache frequently used values
   - **Savings**: 500-1,500 per transaction

### Low Impact (<5% savings)

6. **Event optimization**: Remove unnecessary indexed parameters
7. **Use unchecked**: For loop counters that can't overflow
8. **Short-circuit conditions**: Put cheapest checks first

---

## 📋 Optimization Checklist

### Already Implemented ✅
- [x] Custom errors instead of require strings
- [x] Immutable token addresses
- [x] ReentrancyGuard on critical functions
- [x] Proper function visibility (external vs public)
- [x] Use of events for off-chain indexing

### To Implement 🔄
- [ ] Storage variable packing
- [ ] Bitmap for Roulette color checks
- [ ] Memory caching in complex functions
- [ ] Batch operation support
- [ ] Calldata for external arrays/strings
- [ ] Unchecked math where safe
- [ ] Optimize event indexing

### Nice to Have 💡
- [ ] Proxy pattern for upgradeable contracts
- [ ] EIP-2535 Diamond pattern
- [ ] Assembly optimization for hot paths
- [ ] Merkle tree for large datasets

---

## 🧪 Testing Gas Optimizations

### Before Optimization
```bash
# Run baseline gas report
REPORT_GAS=true npm test > gas-baseline.txt
```

### After Optimization
```bash
# Run optimized gas report
REPORT_GAS=true npm test > gas-optimized.txt

# Compare
diff gas-baseline.txt gas-optimized.txt
```

### Benchmark Specific Functions

```javascript
// In test file
it("benchmark: bet function gas", async () => {
    const tx = await contract.bet(guess, amount);
    const receipt = await tx.wait();
    console.log("Gas used:", receipt.gasUsed.toString());
});
```

---

## 💰 Cost-Benefit Analysis

### Is Optimization Worth It?

**Factors to Consider**:
- **User frequency**: High-usage functions benefit most
- **Network costs**: Base (L2) vs Ethereum (L1)
- **Development time**: Hours saved vs gas saved
- **Code complexity**: Don't sacrifice readability

### Base Network (L2)

**Current gas prices**: ~0.01-0.1 gwei
**Transaction cost**: $0.001-0.01

**Verdict**: Current implementation is efficient enough for Base. Focus on security and features over micro-optimizations.

### Ethereum Mainnet (L1)

**Gas prices**: 20-100+ gwei
**Transaction cost**: $5-50+

**Verdict**: Significant optimization needed before mainnet. Target 20-30% gas reduction.

---

## 🎯 Recommended Actions

### For Base Network Deployment (Current)
1. ✅ **Current gas usage is acceptable**
2. Run gas report to establish baseline
3. Monitor gas usage in testnet
4. Document expensive operations
5. Optimize only if user complaints

### For Ethereum Mainnet (Future)
1. ❗ **Implement storage packing**
2. ❗ **Optimize Roulette color checks**
3. ❗ **Add batch operations**
4. ❗ **Extensive gas testing**
5. ❗ **Consider L2 rollup instead**

---

## 📊 Gas Report Example

```text
·--------------------------------|----------------------------|-------------|
|  Solc version: 0.8.20         ·  Optimizer enabled: true  ·  Runs: 200  │
·--------------------------------|----------------------------|-------------|
|  Methods                                                                 │
················|················|·············|·············|··············
|  Contract     ·  Method        ·  Min        ·  Max        ·  Avg        │
················|················|·············|·············|··············
|  DiceRoll     ·  bet           ·  78,456     ·  123,789    ·  95,432     │
················|················|·············|·············|··············
|  CoinFlip     ·  bet           ·  72,345     ·  118,901    ·  88,234     │
················|················|·············|·············|··············
|  Roulette     ·  bet           ·  98,765     ·  156,432    ·  118,901    │
················|················|·············|·············|··············
```

---

## 🔗 Useful Resources

### Tools
- [Hardhat Gas Reporter](https://github.com/cgewecke/hardhat-gas-reporter)
- [ETH Gas Station](https://ethgasstation.info/)
- [Gas Price Oracle](https://docs.base.org/tools/oracles#gas-price-oracle)

### Learning
- [Solidity Gas Optimization Tips](https://mudit.blog/solidity-gas-optimization-tips/)
- [EVM Opcodes & Gas Costs](https://www.evm.codes/)
- [OpenZeppelin Gas Optimization](https://docs.openzeppelin.com/contracts/4.x/api/utils#ReentrancyGuard)

### Analysis
- [Tenderly Gas Profiler](https://tenderly.co/)
- [Sourcify Verification](https://sourcify.dev/)

---

## 📝 Next Steps

1. **Run baseline gas report**:
   ```bash
   cd contracts
   REPORT_GAS=true npm test
   ```

2. **Review `gas-report.txt`**:
   - Identify highest gas functions
   - Note deployment costs
   - Compare to budget

3. **Prioritize optimizations**:
   - Target functions used frequently
   - Focus on user-facing operations
   - Balance complexity vs savings

4. **Implement & test**:
   - One optimization at a time
   - Run tests after each change
   - Compare gas reports

5. **Document results**:
   - Record gas savings
   - Update this guide
   - Share learnings

---

**Created**: Current Session  
**Status**: Ready for gas analysis  
**Next**: Run REPORT_GAS=true npm test  
**Owner**: Development Team  

**Remember**: Premature optimization is the root of all evil. Optimize when needed, not before! 🚀

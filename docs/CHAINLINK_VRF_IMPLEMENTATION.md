# 🎲 **CHAINLINK VRF V2.5 IMPLEMENTATION GUIDE**

**Date**: January 6, 2026  
**Purpose**: Step-by-step guide to implement provably fair randomness  
**Status**: Ready for Implementation

---

## 🎯 **OVERVIEW**

**What is Chainlink VRF?**
Verifiable Random Function - provides cryptographically secure randomness that cannot be manipulated by miners, validators, or the platform.

**Why Critical?**
Current pseudo-random implementation is exploitable. Miners can manipulate `block.timestamp` and `block.difficulty` to predict outcomes.

**Cost**: ~$2-3 per random number request (0.25 LINK on Base)

---

## 📋 **PREREQUISITES**

### **1. LINK Token on Base**
- Base Mainnet LINK: `0x...` (get from Chainlink docs)
- Base Goerli LINK: `0x...` (testnet)

### **2. VRF Coordinator**
- Base Mainnet Coordinator: `0x...`
- Base Goerli Coordinator: `0x...`

### **3. Subscription Setup**
1. Visit [vrf.chain.link](https://vrf.chain.link)
2. Connect wallet to Base network
3. Create new subscription
4. Fund with LINK tokens (minimum 5 LINK recommended)
5. Note your Subscription ID

---

## 🏗️ **ARCHITECTURE**

### **Current Flow (Exploitable)**
```
User places bet → Contract generates pseudo-random → Instant result
```

### **New Flow (Secure)**
```
User places bet → Request VRF → Wait for callback → Process result
```

**Key Change**: Results are no longer instant (2-5 block delay)

---

## 📦 **INSTALLATION**

### **Step 1: Install Chainlink Contracts**
```bash
cd contracts
npm install @chainlink/contracts --save
```

### **Step 2: Verify Installation**
```bash
npx hardhat compile
```

---

## 🔧 **IMPLEMENTATION**

### **Example: DiceRoll.sol with VRF**

#### **Step 1: Import VRF Contracts**
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@chainlink/contracts/src/v0.8/vrf/VRFConsumerBaseV2.sol";
import "@chainlink/contracts/src/v0.8/vrf/interfaces/VRFCoordinatorV2Interface.sol";
```

#### **Step 2: Update Contract Inheritance**
```solidity
contract DiceRoll is 
    VRFConsumerBaseV2, 
    ReentrancyGuard, 
    Pausable, 
    Ownable 
{
    using SafeERC20 for IERC20;
```

#### **Step 3: Add VRF Configuration**
```solidity
    // VRF Configuration
    VRFCoordinatorV2Interface public immutable vrfCoordinator;
    uint64 public subscriptionId;
    bytes32 public keyHash; // Gas lane
    uint32 public callbackGasLimit = 200000;
    uint16 public requestConfirmations = 3;
    uint32 public numWords = 1; // Number of random values
    
    // Request tracking
    struct BetRequest {
        address player;
        uint256 guess;
        uint256 amount;
        bool fulfilled;
        uint256 randomWord;
    }
    
    mapping(uint256 => BetRequest) public requests;
    mapping(address => uint256) public pendingRequests;
```

#### **Step 4: Update Constructor**
```solidity
    constructor(
        address tzsAddress,
        address vrfCoordinatorAddress,
        uint64 _subscriptionId,
        bytes32 _keyHash
    ) 
        VRFConsumerBaseV2(vrfCoordinatorAddress)
        Ownable(msg.sender) 
    {
        if (tzsAddress == address(0)) revert ZeroAddress();
        
        stablecoin = IERC20(tzsAddress);
        tokenDecimals = IERC20Metadata(tzsAddress).decimals();
        
        vrfCoordinator = VRFCoordinatorV2Interface(vrfCoordinatorAddress);
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
        
        uint256 oneToken = 10 ** uint256(tokenDecimals);
        minBet = oneToken;
        maxBet = oneToken * 1000;
    }
```

#### **Step 5: Replace Bet Function**
```solidity
    function bet(uint256 guess, uint256 amount) 
        external 
        nonReentrant 
        whenNotPaused 
        returns (uint256 requestId)
    {
        if (amount == 0) revert ZeroAmount();
        if (guess < 1 || guess > 6) revert InvalidGuess();
        if (amount < minBet) revert BetTooLow();
        if (maxBet != 0 && amount > maxBet) revert BetTooHigh();
        if (pendingRequests[msg.sender] != 0) revert PendingBet();
        
        // Transfer bet amount
        stablecoin.safeTransferFrom(msg.sender, address(this), amount);
        
        // Request randomness from VRF
        requestId = vrfCoordinator.requestRandomWords(
            keyHash,
            subscriptionId,
            requestConfirmations,
            callbackGasLimit,
            numWords
        );
        
        // Store request
        requests[requestId] = BetRequest({
            player: msg.sender,
            guess: guess,
            amount: amount,
            fulfilled: false,
            randomWord: 0
        });
        
        pendingRequests[msg.sender] = requestId;
        
        emit BetPlaced(msg.sender, requestId, guess, amount);
        
        return requestId;
    }
```

#### **Step 6: Implement VRF Callback**
```solidity
    function fulfillRandomWords(
        uint256 requestId,
        uint256[] memory randomWords
    ) internal override {
        BetRequest storage request = requests[requestId];
        
        if (request.fulfilled) return;
        request.fulfilled = true;
        request.randomWord = randomWords[0];
        
        // Calculate result
        uint256 roll = (randomWords[0] % 6) + 1;
        bool win = roll == request.guess;
        uint256 payout = 0;
        
        if (win) {
            payout = request.amount * 582 / 100; // 5.82x (3% house edge)
            if (payout <= stablecoin.balanceOf(address(this))) {
                stablecoin.safeTransfer(request.player, payout);
            }
        }
        
        // Clear pending request
        delete pendingRequests[request.player];
        
        emit BetResult(
            request.player,
            requestId,
            request.guess,
            roll,
            win,
            payout
        );
    }
```

#### **Step 7: Add Admin Functions**
```solidity
    function setVRFConfig(
        uint64 _subscriptionId,
        bytes32 _keyHash,
        uint32 _callbackGasLimit,
        uint16 _requestConfirmations
    ) external onlyOwner {
        subscriptionId = _subscriptionId;
        keyHash = _keyHash;
        callbackGasLimit = _callbackGasLimit;
        requestConfirmations = _requestConfirmations;
    }
    
    function getRequestStatus(uint256 requestId) 
        external 
        view 
        returns (BetRequest memory) 
    {
        return requests[requestId];
    }
```

#### **Step 8: Update Events**
```solidity
    event BetPlaced(
        address indexed player,
        uint256 indexed requestId,
        uint256 guess,
        uint256 amount
    );
    
    event BetResult(
        address indexed player,
        uint256 indexed requestId,
        uint256 guess,
        uint256 roll,
        bool win,
        uint256 payout
    );
```

---

## 🚀 **DEPLOYMENT**

### **Step 1: Get VRF Parameters**

**Base Goerli Testnet**:
```javascript
const VRF_COORDINATOR = "0x..."; // From Chainlink docs
const KEY_HASH = "0x..."; // 500 gwei gas lane
const SUBSCRIPTION_ID = 123; // Your subscription ID
```

**Base Mainnet**:
```javascript
const VRF_COORDINATOR = "0x...";
const KEY_HASH = "0x...";
const SUBSCRIPTION_ID = 456;
```

### **Step 2: Deploy Contract**
```javascript
// scripts/deploy-vrf-diceroll.js
const { ethers } = require("hardhat");

async function main() {
    const TZS_ADDRESS = "0x..."; // Your stablecoin
    const VRF_COORDINATOR = "0x...";
    const SUBSCRIPTION_ID = 123;
    const KEY_HASH = "0x...";
    
    const DiceRoll = await ethers.getContractFactory("DiceRoll");
    const diceRoll = await DiceRoll.deploy(
        TZS_ADDRESS,
        VRF_COORDINATOR,
        SUBSCRIPTION_ID,
        KEY_HASH
    );
    
    await diceRoll.waitForDeployment();
    console.log("DiceRoll deployed to:", await diceRoll.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
```

### **Step 3: Add Consumer to Subscription**
1. Go to [vrf.chain.link](https://vrf.chain.link)
2. Select your subscription
3. Click "Add Consumer"
4. Enter deployed contract address
5. Confirm transaction

### **Step 4: Test**
```bash
npx hardhat run scripts/deploy-vrf-diceroll.js --network baseGoerli
```

---

## 🧪 **TESTING**

### **Unit Test Example**
```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DiceRoll with VRF", function () {
    let diceRoll, mockVRF, tzsToken;
    
    beforeEach(async function () {
        // Deploy mock VRF coordinator
        const MockVRF = await ethers.getContractFactory("VRFCoordinatorV2Mock");
        mockVRF = await MockVRF.deploy(0, 0);
        
        // Create subscription
        await mockVRF.createSubscription();
        const subId = 1;
        
        // Fund subscription
        await mockVRF.fundSubscription(subId, ethers.parseEther("10"));
        
        // Deploy DiceRoll
        const DiceRoll = await ethers.getContractFactory("DiceRoll");
        diceRoll = await DiceRoll.deploy(
            tzsToken.address,
            mockVRF.address,
            subId,
            ethers.ZeroHash
        );
        
        // Add consumer
        await mockVRF.addConsumer(subId, diceRoll.address);
    });
    
    it("Should place bet and request randomness", async function () {
        const [player] = await ethers.getSigners();
        const betAmount = ethers.parseEther("10");
        
        await tzsToken.approve(diceRoll.address, betAmount);
        
        const tx = await diceRoll.bet(3, betAmount);
        const receipt = await tx.wait();
        
        // Check event emitted
        expect(receipt.events[0].event).to.equal("BetPlaced");
    });
    
    it("Should fulfill randomness and determine winner", async function () {
        // Place bet
        const requestId = await diceRoll.bet(3, ethers.parseEther("10"));
        
        // Simulate VRF callback
        await mockVRF.fulfillRandomWords(requestId, diceRoll.address);
        
        // Check result
        const request = await diceRoll.getRequestStatus(requestId);
        expect(request.fulfilled).to.be.true;
    });
});
```

---

## 💰 **COST ANALYSIS**

### **Per Request Costs**
- **Gas**: ~150,000 gas (~$0.50 at 50 gwei)
- **LINK**: 0.25 LINK (~$2.50 at $10/LINK)
- **Total**: ~$3 per bet

### **Optimization Strategies**
1. **Batch Requests**: Combine multiple bets into one VRF request
2. **Lower Confirmations**: Use 1-2 confirmations instead of 3 (faster but slightly less secure)
3. **Callback Gas**: Optimize callback function to use less gas
4. **Direct Funding**: Fund subscription in bulk to reduce transaction costs

### **Monthly Costs (1000 bets/day)**
- 30,000 bets/month
- 30,000 × $3 = $90,000/month in VRF costs
- **Revenue needed**: $90,000 / 0.03 (house edge) = $3,000,000 volume

---

## 📊 **CONTRACTS TO UPDATE**

### **Priority Order**
1. ✅ **DiceRoll.sol** - Template created above
2. **CoinFlip.sol** - Similar to DiceRoll
3. **Roulette.sol** - Single random number
4. **Slots.sol** - Need 3 random numbers (numWords = 3)
5. **Baccarat.sol** - Need 2 random numbers
6. **Blackjack.sol** - Multiple random numbers per game

### **Estimated Timeline**
- DiceRoll: 1 day (template)
- CoinFlip: 4 hours (copy template)
- Roulette: 4 hours
- Slots: 6 hours (3 random numbers)
- Baccarat: 6 hours (complex logic)
- Blackjack: 8 hours (most complex)
- **Total**: ~3 weeks with testing

---

## ⚠️ **IMPORTANT CONSIDERATIONS**

### **User Experience**
- Results are no longer instant (2-5 block delay = 4-10 seconds)
- Need to show "Waiting for result..." UI
- Consider implementing result notifications

### **Frontend Changes Required**
```javascript
// Old (instant):
const result = await diceRoll.bet(guess, amount);

// New (async):
const requestId = await diceRoll.bet(guess, amount);
// Listen for BetResult event
diceRoll.on("BetResult", (player, reqId, guess, roll, win, payout) => {
    if (reqId === requestId) {
        // Show result to user
    }
});
```

### **Error Handling**
- VRF request can fail if subscription unfunded
- Need fallback mechanism or refund logic
- Monitor subscription balance

### **Security**
- VRF callback can only be called by VRF Coordinator
- No one (including platform) can manipulate results
- Results are verifiable on-chain

---

## 🎯 **SUCCESS CRITERIA**

- ✅ All casino games use Chainlink VRF
- ✅ No exploitable randomness
- ✅ Results verifiable on-chain
- ✅ Subscription properly funded
- ✅ Frontend handles async results
- ✅ Comprehensive tests passing
- ✅ Deployed to testnet and verified

---

## 📚 **RESOURCES**

- [Chainlink VRF Docs](https://docs.chain.link/vrf/v2/introduction)
- [Base Network VRF](https://docs.chain.link/vrf/v2/supported-networks#base)
- [VRF Best Practices](https://docs.chain.link/vrf/v2/best-practices)
- [VRF Security Considerations](https://docs.chain.link/vrf/v2/security)

---

**Last Updated**: January 6, 2026  
**Status**: Ready for Implementation  
**Estimated Effort**: 3 weeks  
**Priority**: 🔴 CRITICAL

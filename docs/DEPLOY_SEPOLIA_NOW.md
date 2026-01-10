# 🚀 Deploy to Base Sepolia NOW

## ⚡ 3 Steps to Deploy

### 1️⃣ Get Testnet ETH
https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
- Request 0.5 ETH (FREE)

### 2️⃣ Configure `.env`
```bash
cd contracts
# Edit .env file with:
PRIVATE_KEY=your_key_without_0x
BASESCAN_API_KEY=your_api_key
```

### 3️⃣ Deploy
```bash
npx hardhat run scripts/deploy-and-config.js --network baseSepolia
```

---

## 🌐 Base Sepolia Network

**Add to MetaMask:**
- Network: Base Sepolia
- RPC: `https://sepolia.base.org`
- Chain ID: `84532`
- Explorer: `https://sepolia.basescan.org`

---

## ✅ After Deployment

**Verify contracts:**
```bash
npx hardhat verify --network baseSepolia <ADDRESS> <ARGS>
```

**Start frontend:**
```bash
cd frontend
npm start
```

---

## 🔑 Get Your Keys

- **Private Key**: MetaMask → Account Details → Export
- **API Key**: https://basescan.org/myapikey

⚠️ Use testnet wallet only!

---

**Full guide**: See `DEPLOY_BASE_SEPOLIA.md`

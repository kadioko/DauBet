# Getting Started

This guide will help you set up DauBet for local development.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- MetaMask browser extension
- Git

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/kadioko/DauBet.git
cd DauBet
```

### 2. Install Dependencies

```bash
# Install contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Setup

Create environment files:

```bash
# Frontend environment
cp frontend/.env.example frontend/.env.local
```

Edit `frontend/.env.local` with your configuration:

```env
# Network
REACT_APP_NETWORK=base-sepolia
REACT_APP_RPC_URL=https://sepolia.base.org

# Contract Addresses (after deployment)
REACT_APP_TZS_ADDRESS=0x...
REACT_APP_BETTING_ADDRESS=0x...
# ... other addresses

# Optional APIs
REACT_APP_FOOTBALL_API_KEY=your_key
REACT_APP_NEWS_API_KEY=your_key
```

### 4. Start Local Blockchain (Optional)

For local testing:

```bash
cd contracts
npx hardhat node
```

### 5. Deploy Contracts (Local)

In a new terminal:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed addresses to your `.env.local`.

### 6. Start Frontend

```bash
cd frontend
npm start
```

Visit http://localhost:3000

## Connecting MetaMask

1. Open MetaMask
2. Add network:
   - **Local**: RPC URL `http://127.0.0.1:8545`, Chain ID `31337`
   - **Base Sepolia**: RPC URL `https://sepolia.base.org`, Chain ID `84532`
3. Import test account (for local development)

## Running Tests

```bash
# Contract tests
cd contracts
npm test

# Frontend tests
cd frontend
npm test
```

## Next Steps

- [Architecture Overview](./architecture.md)
- [Smart Contract Guide](./contracts/README.md)
- [Frontend Development](./frontend/README.md)

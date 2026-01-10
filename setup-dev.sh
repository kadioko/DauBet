#!/bin/bash

# Dau Bets Development Setup Script
echo "🎰 Setting up Dau Bets development environment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 14+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Setup contracts
echo "📦 Installing contract dependencies..."
cd contracts
npm install

# Copy environment template
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created .env file from template. Please update with your keys."
fi

# Compile contracts
echo "🔨 Compiling smart contracts..."
npm run compile

echo "📋 Running contract tests..."
npm test

# Setup frontend
echo "🌐 Installing frontend dependencies..."
cd ../frontend
npm install

echo "✨ Development setup complete!"
echo ""
echo "🚀 Next steps:"
echo "1. Update contracts/.env with your private key and API keys"
echo "2. Start local Hardhat network: cd contracts && npm run node"
echo "3. Deploy contracts: cd contracts && npm run deploy:local"
echo "4. Start frontend: cd frontend && npm start"
echo ""
echo "📖 See README.md for detailed instructions"

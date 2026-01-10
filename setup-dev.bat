@echo off
echo 🎰 Setting up Dau Bets development environment...

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 14+ first.
    exit /b 1
)

echo ✅ Node.js version:
node --version

:: Setup contracts
echo 📦 Installing contract dependencies...
cd contracts
call npm install

:: Copy environment template
if not exist .env (
    copy .env.example .env
    echo 📝 Created .env file from template. Please update with your keys.
)

:: Compile contracts
echo 🔨 Compiling smart contracts...
call npm run compile

echo 📋 Running contract tests...
call npm test

:: Setup frontend
echo 🌐 Installing frontend dependencies...
cd ..\frontend
call npm install

echo ✨ Development setup complete!
echo.
echo 🚀 Next steps:
echo 1. Update contracts\.env with your private key and API keys
echo 2. Start local Hardhat network: cd contracts ^&^& npm run node
echo 3. Deploy contracts: cd contracts ^&^& npm run deploy:local
echo 4. Start frontend: cd frontend ^&^& npm start
echo.
echo 📖 See README.md for detailed instructions

pause

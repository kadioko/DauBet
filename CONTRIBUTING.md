# Contributing to DauBet

Thank you for your interest in contributing to DauBet! This document provides guidelines and instructions for contributing to this decentralized betting platform.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Security](#security)

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment. We expect all contributors to:

- Be respectful and considerate in all interactions
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Accept responsibility for mistakes and learn from them

## Getting Started

### Prerequisites

- **Node.js** >= 14.0.0
- **npm** or **yarn**
- **Git**
- **MetaMask** or similar Web3 wallet (for testing)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/DauBet.git
   cd DauBet
   ```
3. Add the upstream remote:
   ```bash
   git remote add upstream https://github.com/kadioko/DauBet.git
   ```

## Development Setup

### Smart Contracts

```bash
cd contracts
npm install
cp .env.example .env
# Edit .env with your configuration
npx hardhat compile
npx hardhat test
```

### Frontend

```bash
cd frontend
npm install
npm start
```

### Running Local Blockchain

```bash
cd contracts
npx hardhat node
# In another terminal
npx hardhat run scripts/deploy.js --network localhost
```

## How to Contribute

### Reporting Bugs

- Use the **Bug Report** issue template
- Include detailed steps to reproduce
- Provide environment details (OS, browser, Node version)
- Include error messages and screenshots if applicable

### Suggesting Features

- Use the **Feature Request** issue template
- Explain the use case and benefits
- Consider implementation complexity
- Be open to discussion and alternatives

### Code Contributions

1. **Check existing issues** - Look for open issues or create one first
2. **Discuss major changes** - For significant changes, open an issue first
3. **Create a branch** - Use descriptive branch names:
   - `feature/add-new-game`
   - `fix/betting-calculation-bug`
   - `docs/update-readme`
4. **Make your changes** - Follow the coding standards below
5. **Test thoroughly** - Add tests for new functionality
6. **Submit a PR** - Follow the pull request process

## Pull Request Process

1. **Update your fork** before creating a PR:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Create a descriptive PR** with:
   - Clear title summarizing the change
   - Description of what changed and why
   - Link to related issue(s)
   - Screenshots for UI changes

3. **Ensure all checks pass**:
   - All tests pass
   - No linting errors
   - Code compiles without warnings

4. **Address review feedback** promptly

5. **Squash commits** if requested before merge

## Coding Standards

### Solidity (Smart Contracts)

- Use Solidity version `^0.8.0`
- Follow [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- Use custom errors instead of require strings
- Add NatSpec documentation for all public functions
- Use SafeERC20 for token transfers
- Include reentrancy guards where needed

```solidity
// Good
error InsufficientBalance(uint256 required, uint256 available);

/// @notice Places a bet on a game
/// @param gameId The ID of the game
/// @param amount The bet amount in tokens
function placeBet(uint256 gameId, uint256 amount) external nonReentrant {
    if (amount > balances[msg.sender]) {
        revert InsufficientBalance(amount, balances[msg.sender]);
    }
    // ...
}
```

### JavaScript/React (Frontend)

- Use ES6+ features
- Use functional components with hooks
- Follow existing code style
- Use meaningful variable names
- Add PropTypes or TypeScript types

```javascript
// Good
const GameCard = ({ game, onPlay, isLoading }) => {
  const { t } = useLanguage();
  
  return (
    <div className="game-card">
      <h3>{game.name}</h3>
      <button onClick={() => onPlay(game.id)} disabled={isLoading}>
        {isLoading ? t('loading') : t('play')}
      </button>
    </div>
  );
};
```

### CSS

- Use CSS variables for theming
- Follow BEM naming convention where applicable
- Ensure responsive design
- Support both dark and light themes

## Testing Guidelines

### Smart Contract Tests

```bash
cd contracts
npx hardhat test
npx hardhat coverage  # For coverage report
```

- Test all public functions
- Include edge cases and failure scenarios
- Test access control
- Test with different user roles

### Frontend Tests

```bash
cd frontend
npm test
```

- Test component rendering
- Test user interactions
- Mock contract calls

## Security

### Reporting Security Issues

**Do NOT open public issues for security vulnerabilities.**

Instead, please email security concerns directly to the maintainers or use GitHub's private vulnerability reporting feature.

### Security Best Practices

- Never commit private keys or secrets
- Use `.env` files for sensitive configuration
- Always use SafeERC20 for token operations
- Include reentrancy protection
- Validate all user inputs
- Follow the principle of least privilege

## Questions?

If you have questions, feel free to:
- Open a Discussion on GitHub
- Check existing issues and documentation
- Reach out to maintainers

Thank you for contributing to DauBet! 🎲

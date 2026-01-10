# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 2.x.x   | :white_check_mark: |
| 1.x.x   | :x:                |

## Reporting a Vulnerability

We take security seriously at DauBet. If you discover a security vulnerability, please report it responsibly.

### How to Report

1. **DO NOT** create a public GitHub issue for security vulnerabilities
2. **DO** use GitHub's private security advisory feature:
   - Go to https://github.com/kadioko/DauBet/security/advisories/new
   - Provide a detailed description of the vulnerability
   - Include steps to reproduce if possible

### What to Include

- Type of vulnerability (e.g., reentrancy, access control, front-running)
- Location of the affected code (file, function, line number)
- Step-by-step reproduction instructions
- Potential impact assessment
- Suggested fix (if you have one)

### Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Resolution Target**: Within 30 days (depends on severity)

### Severity Levels

| Level | Description | Examples |
|-------|-------------|----------|
| **Critical** | Direct fund loss possible | Reentrancy, unauthorized withdrawals |
| **High** | Significant impact on protocol | Access control bypass, oracle manipulation |
| **Medium** | Limited impact | DoS, griefing attacks |
| **Low** | Minimal impact | Gas optimization, code quality |

## Security Best Practices

### For Contributors

1. **Never commit secrets** - Use environment variables
2. **Test thoroughly** - Write tests for edge cases
3. **Follow Solidity best practices** - Use latest compiler, SafeERC20, etc.
4. **Get reviews** - All PRs require approval before merge

### For Users

1. **Verify contract addresses** - Always check official sources
2. **Use hardware wallets** - For significant amounts
3. **Start small** - Test with small amounts first
4. **Check approvals** - Only approve what you need

## Smart Contract Security

### Audits

- [ ] Professional audit pending (pre-mainnet requirement)

### Security Measures Implemented

- ReentrancyGuard on all external functions
- SafeERC20 for token transfers
- Pausable contracts for emergency stops
- Access control with Ownable
- Input validation with custom errors
- Event emission for transparency

### Known Limitations

1. **Randomness**: Currently uses pseudo-random for testing. Production will use Chainlink VRF.
2. **Oracle**: Sports betting requires trusted oracle for results.

## Bug Bounty

We plan to launch a bug bounty program before mainnet. Details will be announced.

## Contact

For security concerns: Use GitHub Security Advisories
For general questions: Open a GitHub Discussion

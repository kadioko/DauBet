# 🚀 CI/CD Pipeline Setup

## Overview

Dau Bets uses GitHub Actions for continuous integration and deployment. The pipeline automatically tests, builds, and deploys code changes.

---

## Workflows

### 1. Test and Deploy (`test-and-deploy.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main`

**Jobs:**
- ✅ **Contract Tests**: Compile, test, and analyze smart contracts
- ✅ **Frontend Tests**: Build and validate frontend
- ✅ **Security Audit**: Check dependencies for vulnerabilities
- ✅ **Code Quality**: Check for issues and large files
- 🚀 **Deploy to Testnet**: Auto-deploy on main branch push

### 2. PR Checks (`pr-checks.yml`)

**Triggers:**
- Pull request opened/updated

**Jobs:**
- Quick validation of contracts and frontend
- Fast feedback for contributors

---

## Setup Instructions

### Required Secrets

Add these secrets in GitHub Settings > Secrets and variables > Actions:

#### Testnet Deployment
```
TESTNET_PRIVATE_KEY=your_private_key_without_0x
BASESCAN_API_KEY=your_basescan_api_key
```

#### Optional (for gas reporting)
```
COINMARKETCAP_API_KEY=your_coinmarketcap_api_key
```

### Setting Secrets

1. Go to your repository on GitHub
2. Click **Settings** > **Secrets and variables** > **Actions**
3. Click **New repository secret**
4. Add each secret name and value
5. Click **Add secret**

---

## Workflow Details

### Contract Tests Job

```yaml
Steps:
1. Checkout code
2. Setup Node.js 18.x
3. Install dependencies
4. Run Solhint linter
5. Compile contracts
6. Run all tests (200+ tests)
7. Generate gas report
8. Check contract sizes
```

**Artifacts Generated:**
- `gas-report.txt` - Gas usage analysis
- Contract compilation output

### Frontend Tests Job

```yaml
Steps:
1. Checkout code
2. Setup Node.js 18.x
3. Install dependencies
4. Run ESLint
5. Build production bundle
6. Upload build artifacts
```

**Artifacts Generated:**
- `frontend-build/` - Production build files

### Security Audit Job

```yaml
Steps:
1. Checkout code
2. Audit contract dependencies
3. Audit frontend dependencies
4. Report vulnerabilities
```

**Security Levels:**
- Critical: Fails the build
- High: Fails the build
- Moderate: Warning only
- Low: Ignored

### Deploy to Testnet Job

**Conditions:**
- Only runs on `main` branch
- Only runs on push (not PR)
- Requires contract tests to pass
- Requires frontend tests to pass

**Steps:**
1. Install dependencies
2. Deploy all contracts to Base Goerli
3. Verify contracts on Basescan
4. Save deployment addresses
5. Upload config to artifacts

---

## Branch Strategy

### Main Branch
- Protected branch
- Requires PR approval
- Auto-deploys to testnet
- All tests must pass

### Develop Branch
- Development work
- Runs all tests
- No auto-deploy

### Feature Branches
- Created from `develop`
- Pull request to `develop`
- Runs quick checks

---

## Local Testing Before Push

### Run All Checks Locally

```bash
# Test contracts
cd contracts
npm install
npm test
npx hardhat compile

# Test frontend
cd ../frontend
npm install
npm run build

# Run gas analysis
cd ../contracts
REPORT_GAS=true npm test

# Check contract sizes
CONTRACT_SIZER=true npx hardhat compile
```

### Pre-commit Checklist

- [ ] All tests passing locally
- [ ] Code linted (no errors)
- [ ] Contracts compile successfully
- [ ] Frontend builds without errors
- [ ] No console.log statements
- [ ] Comments added for complex logic
- [ ] Gas costs reviewed if contract changes
- [ ] Security considerations documented

---

## Monitoring Workflows

### View Workflow Runs

1. Go to **Actions** tab in GitHub
2. See all workflow runs
3. Click on a run to see details
4. Download artifacts if needed

### Workflow Status

- ✅ **Green checkmark**: All jobs passed
- ❌ **Red X**: At least one job failed
- 🟡 **Yellow dot**: Workflow in progress
- ⚪ **Gray circle**: Workflow queued

### Debugging Failed Workflows

1. Click on the failed workflow
2. Click on the failed job
3. Expand the failed step
4. Read error messages
5. Fix locally and push again

---

## Artifacts

### Gas Report

**Location:** `gas-report` artifact

**Contains:**
- Gas usage for all functions
- Average, min, max gas costs
- USD cost estimates
- Deployment costs

**Download:**
1. Go to workflow run
2. Scroll to **Artifacts** section
3. Download `gas-report`

### Frontend Build

**Location:** `frontend-build` artifact

**Contains:**
- Optimized production build
- Static HTML/CSS/JS files
- Asset files

**Use Case:**
- Verify build output
- Deploy to hosting service
- Debug build issues

### Deployment Addresses

**Location:** `deployment-addresses` artifact

**Contains:**
- Contract addresses on testnet
- ABI configurations
- Network information

**Use Case:**
- Frontend integration
- Verification
- Documentation

---

## Environment Variables

### In Workflows

```yaml
env:
  NODE_VERSION: '18.x'
  REPORT_GAS: 'true'
  CONTRACT_SIZER: 'true'
```

### In Secrets

```yaml
secrets:
  TESTNET_PRIVATE_KEY: ${{ secrets.TESTNET_PRIVATE_KEY }}
  BASESCAN_API_KEY: ${{ secrets.BASESCAN_API_KEY }}
  COINMARKETCAP_API_KEY: ${{ secrets.COINMARKETCAP_API_KEY }}
```

---

## Notifications

### Success Notifications

- ✅ All checks passed
- 🚀 Deployed to testnet (if applicable)
- 📊 Artifacts generated

### Failure Notifications

- ❌ Test failures with logs
- ⚠️ Security vulnerabilities found
- 💥 Build errors

### Email Notifications

GitHub sends emails automatically for:
- Failed workflows on your commits
- PR status changes
- @mentions in PR comments

---

## Cost Optimization

### Concurrent Jobs

Workflows run multiple jobs in parallel:
- Contracts tests
- Frontend tests
- Security audit

**Benefit:** Faster feedback (~3-5 minutes)

### Conditional Deployment

Deployment only runs on `main` branch:
- Saves API calls
- Prevents accidental deploys
- Reduces testnet ETH usage

### Caching

Node modules are cached:
- Faster installations
- Less bandwidth
- Quicker workflows

---

## Best Practices

### Commit Messages

```
feat: add pause mechanism to all contracts
fix: resolve token approval race condition
test: add comprehensive Slots tests
docs: update deployment instructions
chore: update dependencies
```

### PR Guidelines

1. Keep PRs small and focused
2. Link related issues
3. Provide clear description
4. Wait for CI to pass
5. Request reviews
6. Address feedback
7. Squash commits before merge

### Testing Strategy

- Write tests before code
- Aim for >80% coverage
- Test edge cases
- Test error conditions
- Test admin functions
- Test user flows

---

## Troubleshooting

### "npm ci" fails

**Solution:**
- Delete `package-lock.json`
- Run `npm install` locally
- Commit new lock file

### Tests pass locally but fail in CI

**Reasons:**
- Different Node.js versions
- Missing environment variables
- Timing issues
- Network-dependent tests

**Solution:**
- Check Node version match
- Add required secrets
- Mock external calls
- Use fixed timestamps

### Deployment fails

**Common Issues:**
1. **Insufficient testnet ETH**
   - Get more from faucet
   
2. **Invalid private key**
   - Check secret format
   - No 0x prefix needed

3. **Network issues**
   - Check RPC endpoint
   - Verify network name

4. **Contract too large**
   - Optimize contract
   - Split into modules

---

## Future Enhancements

### Planned Additions

- [ ] Automated contract verification
- [ ] Deployment to mainnet workflow
- [ ] Performance benchmarking
- [ ] Visual regression testing
- [ ] Code coverage reporting
- [ ] Automated changelog generation
- [ ] Slack/Discord notifications
- [ ] Dependabot auto-merge
- [ ] Staging environment deployment

---

## Support

### Resources

- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Hardhat CI Guide](https://hardhat.org/hardhat-runner/docs/guides/continuous-integration)
- [Base Network Docs](https://docs.base.org/)

### Getting Help

1. Check workflow logs
2. Review this documentation
3. Search GitHub Issues
4. Ask in team chat
5. Create new issue with logs

---

**Last Updated:** Current Session  
**Status:** ✅ Active and Running  
**Maintained By:** Development Team

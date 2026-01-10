# Dau Bets Runbook

Operational checklist and emergency procedures for the Dau Bets platform.

> This runbook complements the technical docs:
> - `QUICK_START.md`
> - `TESTNET_DEPLOYMENT_GUIDE.md`
> - `GAS_OPTIMIZATION_GUIDE.md`
> - `PAUSE_MECHANISM_SUMMARY.md`
> - `VERIFICATION_COMPLETE.md`
>
> It focuses on **what to do** rather than how the code works.

---

## 1. Environments

- **Local development**
  - Hardhat node on `http://127.0.0.1:8545` (chainId `31337`).
  - Contracts deployed via `deploy-with-config` script.
  - Frontend on `http://localhost:3000`.
- **Testnet**
  - Base Goerli (`https://goerli.base.org`, chainId `84531`).
  - Used for realistic end-to-end testing.
- **Mainnet (planned)**
  - Base mainnet (`https://mainnet.base.org`, chainId `8453`).
  - Only after external security audit and legal review.

See `VERIFICATION_COMPLETE.md` for readiness state and `TESTNET_DEPLOYMENT_GUIDE.md` for detailed network setup.

---

## 2. Start Local Development (Happy Path)

1. **Install dependencies** (from repo root, once per machine):
   ```bash
   # Unix
   ./setup-dev.sh

   # Windows
   setup-dev.bat
   ```

2. **Start Hardhat node**:
   ```bash
   cd contracts
   npx hardhat node
   ```

3. **Deploy contracts and generate frontend config** (new terminal):
   ```bash
   cd contracts
   npx hardhat deploy-with-config --network localhost
   ```

4. **Start frontend** (another terminal):
   ```bash
   cd frontend
   npm start
   ```

5. **Connect MetaMask**:
   - Add network `Hardhat Local` (`http://127.0.0.1:8545`, chainId `31337`).
   - Import the first Hardhat account private key.

If anything fails, check `LOCAL_DEPLOYMENT_SUCCESS.md` and `TESTING_INSTRUCTIONS.txt` for troubleshooting tips.

---

## 3. Routine Health Checks

Run these before major changes or deployments:

- **Contract tests**:
  ```bash
  cd contracts
  npx hardhat test
  ```

- **Gas and contract-size checks** (see `GAS_OPTIMIZATION_GUIDE.md`):
  ```bash
  cd contracts
  REPORT_GAS=true npm test
  ```

- **Frontend build sanity**:
  ```bash
  cd frontend
  npm run build
  ```

- **Review summaries**:
  - `TEST_RESULTS_SUMMARY.md` – recent test runs and coverage.
  - `VERIFICATION_COMPLETE.md` – overall readiness snapshot.

---

## 4. Emergency: Pause the Platform

Use this when a critical bug or exploit is suspected.

### 4.1 Pause via Admin Panel (Preferred)

1. Open the deployed frontend (local or testnet URL).
2. Connect as the **contract owner** wallet.
3. Go to the **Admin** tab.
4. Use the provided controls:
   - **Emergency Pause All** – pauses all game and betting contracts.
   - Individual **Pause** buttons – pause specific games if only one contract is affected.
5. Confirm transactions in your wallet.

The pause mechanisms and invariants are described in detail in `PAUSE_MECHANISM_SUMMARY.md`.

### 4.2 Resume After Incident

Only resume once the issue is understood and mitigated.

1. Ensure a fix is deployed and/or configuration is updated.
2. Connect as the owner and go to **Admin**.
3. Use **Unpause** controls per contract or **Resume All** (if available).
4. Monitor:
   - Recent transactions.
   - Balances in Admin panel.
   - Error logs and any external monitoring you have.

---

## 5. Deploying to Base Goerli (Testnet)

For full instructions use `TESTNET_DEPLOYMENT_GUIDE.md`. High-level:

1. Ensure `.env` in `contracts/` contains:
   ```bash
   PRIVATE_KEY=your_wallet_private_key_here
   BASESCAN_API_KEY=your_basescan_api_key   # optional, for verification
   ```

2. Deploy:
   ```bash
   cd contracts
   npm run deploy:testnet
   ```

3. (Optional) Verify contracts:
   ```bash
   npm run verify:testnet <CONTRACT_ADDRESS>
   ```

4. Update the frontend `contractConfig.js` if the deployment script did not do so automatically.

5. Start the frontend pointing at Base Goerli and test with a funded testnet wallet.

---

## 6. Rolling Out Frontend Changes

1. **Local validation**:
   - Run `npm test` and `npm run build` in `frontend/`.
   - Manually test core flows: Play (Sports/Casino/Prediction), History, Admin.

2. **Commit and push** changes.

3. **CI/CD**:
   - Ensure GitHub Actions workflows in `.github/workflows/` are passing.
   - Review any gas or security reports generated.

4. **Production build & deploy**:
   ```bash
   cd frontend
   npm run build
   # Deploy the build/ directory to your hosting provider
   ```

5. **Post-deploy checks**:
   - Confirm contracts are reachable (no network or ABI errors).
   - Verify language switching (EN/SW) and responsible gambling controls.

---

## 7. Incident Triage Checklist

When something looks wrong in production or testnet:

1. **Identify scope**
   - Is it one user or everyone?
   - Specific game, all games, or prediction markets only?

2. **Check basics**
   - Network: correct Base network selected in wallet?
   - Recent deployments: were contracts or frontend just updated?

3. **Decide on containment**
   - If funds are at risk or odds are incorrect: **pause affected contracts immediately** (see Section 4).

4. **Collect evidence**
   - Transaction hashes.
   - Screenshots or console logs.
   - Any error messages from UI.

5. **Create a short incident note**
   - What happened, when, which contracts, temporary actions taken.

6. **After resolution**
   - Unpause contracts when safe.
   - Update documentation (`CHANGELOG.md`, relevant guides) with fixes.

---

## 8. Responsible Gambling Controls

The frontend includes **soft limits** to encourage responsible play:

- **Max bet per wager** – user-defined cap per individual bet.
- **Max total stake per session** – user-defined cap for the current session.
- The UI will block or warn on bets that exceed these values.

These limits are user-configurable and are described for players in the README under *Responsible Gambling & Legal Notes*.

---

## 9. When to Escalate

Before moving to mainnet or when handling serious issues:

- **Security**:
  - Engage a professional auditor (see `VERIFICATION_COMPLETE.md` for suggested next steps).
  - Consider bug bounties or insurance.
- **Legal & Compliance**:
  - Confirm local gambling and DeFi regulations.
  - Prepare proper ToS/Privacy Policy.

Use this runbook together with the other docs as the operational playbook for Dau Bets.

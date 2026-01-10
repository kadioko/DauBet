# Chainlink VRF Integration Plan

Technical design notes for upgrading Dau Bets randomness to use Chainlink VRF (or an equivalent secure randomness service).

> **Status**: Design only – no contracts changed yet.  
> **Goal**: Make it easy to implement VRF safely in a later iteration without re-thinking the architecture.

---

## 1. Motivation & Scope

### Goals

- Replace or augment current pseudo-randomness (e.g., block attributes) with **verifiable randomness**.
- Minimize changes to individual game contracts by introducing a **central randomness layer** where possible.
- Preserve the existing game UX (Dice, CoinFlip, Roulette, Baccarat, Blackjack, Slots, SportsBetting, PredictionMarkets).

### Non-Goals (for the first iteration)

- No changes to game math or payout tables.
- No changes to the frontend flows beyond wiring in request/fulfilment status.
- No multi-chain/CCIP integration – focus on Base only.

> Always confirm Chainlink VRF support and configuration for **Base** in the latest Chainlink docs before implementation.

---

## 2. Current State (Randomness)

- Game contracts (DiceRoll, CoinFlip, Roulette, Baccarat, Blackjack, Slots) currently use **on-chain pseudo-randomness** (e.g., block timestamp, blockhash, or similar).
- This is acceptable for **testnet / demo** usage but **not secure** for mainnet:
  - Miners/validators can influence block properties.
  - Players or operators might front-run or manipulate outcomes.

The aim is to replace these sources with a VRF-backed random value per game round.

---

## 3. High-Level Architecture

### Option A: Dedicated `RandomnessCoordinator` Contract (Recommended)

Create a new contract, e.g. `RandomnessCoordinator.sol`, which:

- Owns the VRF subscription (v2+) and is configured as the **consumer**.
- Exposes functions for game contracts to **request randomness** and **receive callbacks**.
- Keeps minimal per-request metadata to route fulfilments to the right game & round.

**Rough responsibilities:**

- `requestRandomnessForGame(game, gameRoundId, extraData)` → returns `requestId`.
- `fulfillRandomWords(requestId, randomWords[])` (Chainlink callback) →
  - Looks up which game and round this request belongs to.
  - Calls a well-defined callback function on that game contract, e.g. `onRandomnessReady(gameRoundId, randomWord)`.

### Option B: Direct VRF in Each Game Contract (Simpler, More Duplication)

- Each game contract inherits from the VRF consumer base and calls VRF directly.
- Pros: Simple mental model per contract.
- Cons: Duplicated code, more configuration and subscription management, more work when upgrading VRF or moving networks.

**Recommendation**: Start with **Option A** (coordinator) to keep future maintenance simpler.

---

## 4. Contract-Level Design

### 4.1 `RandomnessCoordinator` Interface (Draft)

```solidity
interface IRandomnessCoordinator {
    function requestRandomnessForGame(
        address game,
        uint256 gameRoundId,
        bytes calldata data
    ) external returns (uint256 requestId);
}
```

- `game` – the calling game contract.
- `gameRoundId` – game-specific identifier for this round/spin/bet.
- `data` – optional packed parameters (e.g. bet type) needed by the game when randomness arrives.

Internally, the coordinator stores something like:

```solidity
struct RequestMeta {
    address game;
    uint256 gameRoundId;
    bytes data;
}

mapping(uint256 => RequestMeta) public requests; // requestId => meta
```

### 4.2 Game Contract Interface (Callback)

Each VRF-enabled game contract implements an interface like:

```solidity
interface IRandomnessConsumerGame {
    function onRandomnessReady(
        uint256 gameRoundId,
        uint256 randomWord,
        bytes calldata data
    ) external;
}
```

The coordinator’s `fulfillRandomWords` (Chainlink callback) does roughly:

1. Look up `RequestMeta` for `requestId`.
2. Call `IRandomnessConsumerGame(meta.game).onRandomnessReady(meta.gameRoundId, randomWords[0], meta.data);`
3. Clean up storage (delete mapping entry).

Access control: only the coordinator is authorized to call `onRandomnessReady` on game contracts.

---

## 5. Integration Plan per Contract

### 5.1 DiceRoll

- **Current flow**: Player calls `rollDice(guess, amount)`, contract computes outcome synchronously.
- **VRF flow (proposed)**:
  1. Player calls `requestRoll(guess, amount)`.
  2. Contract records the pending roll (`gameRoundId` or `rollId`) and transfers/locks the stake.
  3. Contract calls `RandomnessCoordinator.requestRandomnessForGame(...)`.
  4. When VRF fulfills, coordinator calls `onRandomnessReady(rollId, randomWord, data)`.
  5. DiceRoll derives a result (1–6) from the random word and settles the bet.

### 5.2 CoinFlip / Roulette / Slots / Blackjack / Baccarat

- Follow the same pattern as DiceRoll:
  - Split **request** and **settlement**.
  - Represent each game instance with a unique id.
  - Use `randomWord` to derive outcomes according to existing payout rules.

For multi-spin games (e.g. slots with multiple reels or blackjack with several cards), you can derive multiple values deterministically from a single word, e.g.:

```solidity
uint256 r1 = uint256(keccak256(abi.encode(randomWord, 0)));
uint256 r2 = uint256(keccak256(abi.encode(randomWord, 1)));
// etc.
```

### 5.3 SportsBetting & PredictionMarkets

- These do **not** typically need VRF (results are resolved via oracle events).
- Ensure they **do not** depend on pseudo-randomness anywhere.

---

## 6. Frontend Considerations

Frontend changes are mostly about **asynchronous resolution**:

- Currently, some games may assume that the result is available immediately after the transaction.
- With VRF, you may need to:
  - Show a clear **“Awaiting randomness / result”** state (e.g. spinner + message).
  - Poll or subscribe to events (e.g. `GameResolved`, `RollSettled`) indicating that the VRF-backed result is ready.
- Update UI copy to explain that results may take a few extra seconds.

No change is required to the overall navigation or responsible gambling controls.

---

## 7. Network & Configuration

Before implementation:

- Confirm **Chainlink VRF support on Base** (testnet + mainnet) and note:
  - Subscription manager address.
  - Key hash / gas lane.
  - Coordinator contract address.
  - LINK (or native) payment details.
- Add configuration entries to the Hardhat config for VRF parameters per network.

Deployment flow updates:

1. Deploy `RandomnessCoordinator` on target network.
2. Create a VRF subscription and fund it.
3. Add the coordinator as a consumer.
4. Deploy game contracts that reference the coordinator.

---

## 8. Testing Strategy

- **Unit tests (contracts)**:
  - Use a mock VRF coordinator in Hardhat tests.
  - Test happy paths: request → callback → settlement for each game.
  - Test failure cases: invalid callbacks, double fulfill, expired requests.

- **Integration tests (scripts)**:
  - Scripts that simulate the full flow on a testnet with real VRF where possible.

- **Gas analysis**:
  - Re-run `REPORT_GAS=true npm test` and add notes to `GAS_OPTIMIZATION_GUIDE.md`.

---

## 9. Security Considerations

- Ensure only the real VRF coordinator (or a trusted mock in tests) can call `fulfillRandomWords`.
- Ensure only the `RandomnessCoordinator` can call `onRandomnessReady` on game contracts.
- Prevent replay attacks by deleting request metadata once fulfilled.
- Consider DoS vectors if VRF fulfilment fails or is delayed:
  - Allow users to cancel/refund after a long timeout.

---

## 10. Implementation Checklist

- [ ] Confirm Chainlink VRF availability and parameters for Base networks.
- [ ] Implement `RandomnessCoordinator.sol` with VRF consumer logic.
- [ ] Implement `IRandomnessCoordinator` and `IRandomnessConsumerGame` interfaces.
- [ ] Update DiceRoll to use VRF via coordinator.
- [ ] Update CoinFlip, Roulette, Slots, Blackjack, Baccarat to use VRF.
- [ ] Add/extend tests with VRF mocks for each VRF-enabled contract.
- [ ] Update deployment scripts to configure VRF on each network.
- [ ] Update frontend to handle asynchronous result state and copy.
- [ ] Update documentation (`GAS_OPTIMIZATION_GUIDE.md`, `VERIFICATION_COMPLETE.md`, README future enhancements).

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { ethers } from 'ethers';
import './App.css';
import { CONTRACT_ADDRESSES, TZS_ABI, CASINO_GAME_ABI, SPORTS_BETTING_ABI } from './contractConfig.js';
import { useLanguage } from './contexts/LanguageContext';
import { parseContractError } from './utils/errorHandler';
import { trackWalletConnect, trackBetPlaced, trackError } from './utils/analytics';
import LanguageSelector from './components/LanguageSelector';
import WinsTicker from './components/WinsTicker';
import StatsDisplay from './components/StatsDisplay';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load heavy components for better initial load time
const PredictionMarkets = lazy(() => import('./components/PredictionMarkets'));
const EnhancedCasino = lazy(() => import('./components/EnhancedCasino'));
const EnhancedSportsBetting = lazy(() => import('./components/EnhancedSportsBetting'));
const ModernCasino = lazy(() => import('./components/ModernCasino'));
const ModernSportsBetting = lazy(() => import('./components/ModernSportsBetting'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const TransactionHistory = lazy(() => import('./components/TransactionHistory'));

const TOKEN_DECIMALS = 18;
const TOKEN_SYMBOL = 'TZS';

function AppContent() {
  const { t } = useLanguage();
  const [account, setAccount] = useState(null);
  const [tzzBalance, setTzzBalance] = useState(0);
  const [signer, setSigner] = useState(null);
  const [provider, setProvider] = useState(null);
  const [gameCategory, setGameCategory] = useState('sports'); // sports, casino, or prediction
  const [activeView, setActiveView] = useState('play');
  const [layoutStyle, setLayoutStyle] = useState(() => {
    if (typeof window === 'undefined') return 'modern';
    return localStorage.getItem('daubet-layout') || 'modern';
  }); // enhanced or modern
  const [isApproving, setIsApproving] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [network, setNetwork] = useState(null);
  const [maxBetLimit, setMaxBetLimit] = useState(0);
  const [maxSessionStake, setMaxSessionStake] = useState(0);
  const [sessionStake, setSessionStake] = useState(0);
  const [sessionBets, setSessionBets] = useState(0);
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return localStorage.getItem('daubet-theme') || 'dark';
  });

  const toTokenUnits = (amount) => {
    return ethers.parseUnits(amount.toString(), TOKEN_DECIMALS);
  };

  const fromTokenUnits = (value) => {
    return ethers.formatUnits(value, TOKEN_DECIMALS);
  };

  const getNetworkLabel = () => {
    if (!network) return t('networkUnknown');
    const chainId = Number(network.chainId);
    if (chainId === 8453) return t('networkBaseMainnet');
    if (chainId === 84532) return 'Base Sepolia';
    if (chainId === 84531) return t('networkBaseGoerli');
    if (chainId === 31337) return 'Hardhat Local';
    return t('networkUnknown');
  };

  const isSupportedNetwork = () => {
    if (!network) return true;
    const chainId = Number(network.chainId);
    return chainId === 8453 || chainId === 84532 || chainId === 84531 || chainId === 31337 || chainId === 1337;
  };

  // Use addresses from config file
  const {
    TZS_ADDRESS,
    BETTING_ADDRESS, 
    DICE_ADDRESS,
    FLIP_ADDRESS,
    ROULETTE_ADDRESS,
    BACCARAT_ADDRESS,
    BLACKJACK_ADDRESS,
    SLOTS_ADDRESS
  } = CONTRACT_ADDRESSES || {};

  const contracts = signer && TZS_ADDRESS ? {
    tzs: new ethers.Contract(TZS_ADDRESS, TZS_ABI, signer),
    diceRoll: DICE_ADDRESS ? new ethers.Contract(DICE_ADDRESS, CASINO_GAME_ABI, signer) : null,
    coinFlip: FLIP_ADDRESS ? new ethers.Contract(FLIP_ADDRESS, CASINO_GAME_ABI, signer) : null,
    roulette: ROULETTE_ADDRESS ? new ethers.Contract(ROULETTE_ADDRESS, CASINO_GAME_ABI, signer) : null,
    baccarat: BACCARAT_ADDRESS ? new ethers.Contract(BACCARAT_ADDRESS, CASINO_GAME_ABI, signer) : null,
    blackjack: BLACKJACK_ADDRESS ? new ethers.Contract(BLACKJACK_ADDRESS, CASINO_GAME_ABI, signer) : null,
    slots: SLOTS_ADDRESS ? new ethers.Contract(SLOTS_ADDRESS, CASINO_GAME_ABI, signer) : null,
    sportsBetting: BETTING_ADDRESS ? new ethers.Contract(BETTING_ADDRESS, SPORTS_BETTING_ABI, signer) : null
  } : null;

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setSessionStake(0);
          setSessionBets(0);
        }
      });
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('daubet-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('daubet-layout', layoutStyle);
    }
  }, [layoutStyle]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert(t('noWalletDetected'));
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const prov = new ethers.BrowserProvider(window.ethereum);
      setProvider(prov);
      const net = await prov.getNetwork();
      const sign = await prov.getSigner();
      setSigner(sign);
      setAccount(accounts[0]);
      setNetwork({ chainId: net.chainId, name: net.name });
      setSessionStake(0);
      setSessionBets(0);
      trackWalletConnect(accounts[0], net.name);
      updateBalances(accounts[0], sign);
    } catch (error) {
      console.error(error);
      trackError(error, { context: 'walletConnect' });
    }
  };

  const updateBalances = async (acc, sign) => {
    if (!sign || !TZS_ADDRESS) return;
    try {
      const erc20 = new ethers.Contract(TZS_ADDRESS, TZS_ABI, sign);
      const bal = await erc20.balanceOf(acc);
      setTzzBalance(fromTokenUnits(bal));
      
      // Check approvals for each contract
      const contracts = {
        dice: DICE_ADDRESS,
        flip: FLIP_ADDRESS,
        roulette: ROULETTE_ADDRESS,
        baccarat: BACCARAT_ADDRESS,
        blackjack: BLACKJACK_ADDRESS,
        slots: SLOTS_ADDRESS,
        betting: BETTING_ADDRESS
      };
      
      const approvals = {};
      for (const [name, address] of Object.entries(contracts)) {
        if (address) {
          const allowance = await erc20.allowance(acc, address);
          approvals[name] = fromTokenUnits(allowance);
        }
      }
      setApprovalStatus(approvals);
    } catch (err) {
      console.error('Error updating balances:', err);
      setTzzBalance('0 (Deploy contracts first)');
    }
  };

  const approveToken = async (contractAddress, amount = "1000000") => {
    if (!signer || !TZS_ADDRESS) return false;
    
    setIsApproving(true);
    try {
      const erc20 = new ethers.Contract(TZS_ADDRESS, TZS_ABI, signer);
      const tx = await erc20.approve(contractAddress, toTokenUnits(amount));
      await tx.wait();
      
      // Update approvals
      await updateBalances(account, signer);
      setIsApproving(false);
      setSuccess(t('approvalSuccess'));
      setTimeout(() => setSuccess(''), 5000);
      return true;
    } catch (error) {
      console.error('Approval error:', error);
      setIsApproving(false);
      const parsed = parseContractError(error, t);
      trackError(error, { context: 'approval' });
      setError(parsed.message);
      setTimeout(() => setError(''), 5000);
      setSuccess('');
      return false;
    }
  };

  const placeSportsBet = async (gameId, betType, amount) => {
    if (!signer || !BETTING_ADDRESS) {
      alert(t('connectWalletBetting'));
      return;
    }

    const numericAmount = parseFloat(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }

    if (maxBetLimit > 0 && numericAmount > maxBetLimit) {
      const msg = t('limitMaxBetExceeded');
      setError(msg);
      setTimeout(() => setError(''), 5000);
      return;
    }

    if (maxSessionStake > 0 && sessionStake + numericAmount > maxSessionStake) {
      const msg = t('limitMaxSessionStakeExceeded');
      setError(msg);
      setTimeout(() => setError(''), 5000);
      setSuccess('');
      return;
    }
    
    // Check if we need approval
    const requiredAmount = numericAmount;
    const currentApproval = parseFloat(approvalStatus.betting || '0');
    
    if (currentApproval < requiredAmount) {
      const approved = await approveToken(BETTING_ADDRESS);
      if (!approved) return;
    }
    
    const betting = new ethers.Contract(BETTING_ADDRESS, SPORTS_BETTING_ABI, signer);
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      const tx = await betting.placeBet(gameId, betType, toTokenUnits(amount));
      await tx.wait();
      setLoading(false);
      setSuccess(t('sportsBetSuccess'));
      setTimeout(() => setSuccess(''), 5000);
      setSessionStake(prev => prev + numericAmount);
      setSessionBets(prev => prev + 1);
      trackBetPlaced('sports', numericAmount, betType);
      updateBalances(account, signer);
    } catch (error) {
      console.error('Sports betting error:', error);
      setLoading(false);
      const parsed = parseContractError(error, t);
      trackError(error, { context: 'sportsBet', gameId, betType, amount });
      setError(parsed.message);
      setTimeout(() => setError(''), 5000);
      setSuccess('');
    }
  };

  const playCasino = async (contractAddress, functionName, params, gameType) => {
    if (!signer || !contractAddress) {
      alert(t('connectWalletCasino'));
      return;
    }
    
    // Check if we need approval for games with bet amounts
    const betAmountParam = params.find(p => typeof p === 'number' && p > 0);
    if (betAmountParam && gameType) {
      const requiredAmount = parseFloat(betAmountParam);
      const currentApproval = parseFloat(approvalStatus[gameType] || '0');

      if (!Number.isNaN(requiredAmount) && requiredAmount > 0) {
        if (maxBetLimit > 0 && requiredAmount > maxBetLimit) {
          const msg = t('limitMaxBetExceeded');
          setError(msg);
          setTimeout(() => setError(''), 5000);
          return;
        }

        if (maxSessionStake > 0 && sessionStake + requiredAmount > maxSessionStake) {
          const msg = t('limitMaxSessionStakeExceeded');
          setError(msg);
          setTimeout(() => setError(''), 5000);
          setSuccess('');
          return;
        }
      }
      
      if (currentApproval < requiredAmount) {
        const approved = await approveToken(contractAddress, betAmountParam.toString());
        if (!approved) return;
      }
    }
    
    const contract = new ethers.Contract(contractAddress, CASINO_GAME_ABI, signer);
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      // Convert bet amounts to wei, keep other params as-is
      const processedParams = params.map(p => {
        if (typeof p === 'number' && (functionName.includes('bet') || functionName === 'startGame' || functionName === 'spin')) {
          return toTokenUnits(p);
        }
        return p;
      });
      
      const tx = await contract[functionName](...processedParams);
      await tx.wait();
      setLoading(false);
      setSuccess(t('casinoGameSuccess'));
      setTimeout(() => setSuccess(''), 5000);
      if (betAmountParam && typeof betAmountParam === 'number') {
        setSessionStake(prev => prev + betAmountParam);
        setSessionBets(prev => prev + 1);
      }
      updateBalances(account, signer);
    } catch (error) {
      console.error('Casino game error:', error);
      setLoading(false);
      const errorMsg = error.code === 4001 ? t('transactionRejectedFriendly') : 
                      error.code === -32603 ? t('transactionFailedFriendly') :
                      error.message.includes('insufficient funds') ? t('insufficientBalanceGame') :
                      `${t('casinoGameGenericError')}: ${error.message}`;
      setError(errorMsg);
      setTimeout(() => setError(''), 5000);
      setSuccess('');
    }
  };

  return (
    <div className={`App ${theme}`}>
      <header className="App-header">
        <div className="header-top">
          <LanguageSelector />
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
        <h1 role="banner" aria-label={t('title')}>{t('title')}</h1>
        <p role="contentinfo">{t('subtitle')}</p>
        
        <StatsDisplay account={account} />
        <WinsTicker />
        
        {!account ? (
          <div className="connect-section">
            <button onClick={connectWallet} className="connect-btn">{t('connectWallet')}</button>
          </div>
        ) : (
          <div className="wallet-info">
            <h2>{t('walletConnected')}</h2>
            <p><strong>{t('account')}:</strong> {account.substr(0, 6)}...{account.substr(-4)}</p>
            <p><strong>{t('balance')}:</strong> {tzzBalance} {TOKEN_SYMBOL}</p>
            <p><strong>{t('network')}:</strong> {getNetworkLabel()}</p>
            {network && !isSupportedNetwork() && (
              <div className="status-message error" role="alert" aria-live="polite">
                ⚠️ {t('networkUnsupported')}
              </div>
            )}
            <div className="responsible-gambling-controls">
              <p><strong>{t('responsibleGambling')}</strong></p>
              <div className="responsible-row">
                <label htmlFor="max-bet-per-wager">{t('maxBetPerWager')}</label>
                <input
                  id="max-bet-per-wager"
                  type="number"
                  min="0"
                  value={maxBetLimit}
                  onChange={(e) => setMaxBetLimit(Math.max(0, Number(e.target.value) || 0))}
                  title={t('maxBetPerWagerTooltip') || 'Set the maximum TZS you want to risk on any single bet.'}
                  aria-describedby="max-bet-per-wager-helper"
                />
                <div id="max-bet-per-wager-helper" className="input-helper">
                  {t('maxBetPerWagerHelper')}
                </div>
              </div>
              <div className="responsible-row">
                <label htmlFor="max-session-stake">{t('maxSessionStake')}</label>
                <input
                  id="max-session-stake"
                  type="number"
                  min="0"
                  value={maxSessionStake}
                  onChange={(e) => setMaxSessionStake(Math.max(0, Number(e.target.value) || 0))}
                  title={t('maxSessionStakeTooltip') || 'Set a cap on the total TZS you want to risk during this session.'}
                  aria-describedby="max-session-stake-helper"
                />
                <div id="max-session-stake-helper" className="input-helper">
                  {t('maxSessionStakeHelper')}
                </div>
              </div>
              <div className="responsible-row session-row">
                <span>{t('sessionTotalStake')}: {sessionStake.toFixed(2)} {TOKEN_SYMBOL}</span>
                <span>{t('sessionTotalBets')}: {sessionBets}</span>
              </div>
            </div>
            {isApproving && (
              <div className="status-message approving" role="status" aria-live="polite">
                ⏳ {t('approvingTokens')}
              </div>
            )}
            {loading && (
              <div className="status-message loading" role="status" aria-live="polite">
                🔄 {t('processingTransaction')}
              </div>
            )}
            {error && (
              <div className="status-message error" role="alert" aria-live="assertive">
                ❌ {error}
              </div>
            )}
            {success && (
              <div className="status-message success" role="status" aria-live="polite">
                ✅ {success}
              </div>
            )}
          </div>
        )}
      {account && (
        <div className="game-section">
          <div className="game-content-wrapper">
            <div
              className="main-tabs"
              role="tablist"
              aria-label="Main views"
            >
              <button
                type="button"
                id="tab-play"
                role="tab"
                className={activeView === 'play' ? 'active' : ''}
                aria-selected={activeView === 'play'}
                aria-controls="panel-play"
                onClick={() => setActiveView('play')}
              >
                <span aria-hidden="true">🎮</span>
                <span>{t('playView')}</span>
              </button>
              <button
                type="button"
                id="tab-history"
                role="tab"
                className={activeView === 'history' ? 'active' : ''}
                aria-selected={activeView === 'history'}
                aria-controls="panel-history"
                onClick={() => setActiveView('history')}
              >
                <span aria-hidden="true">📊</span>
                <span>{t('historyView')}</span>
              </button>
              <button
                type="button"
                id="tab-admin"
                role="tab"
                className={activeView === 'admin' ? 'active' : ''}
                aria-selected={activeView === 'admin'}
                aria-controls="panel-admin"
                onClick={() => setActiveView('admin')}
              >
                <span aria-hidden="true">🎛️</span>
                <span>{t('adminView')}</span>
              </button>
            </div>

            {activeView === 'play' && (
              <section
                id="panel-play"
                role="tabpanel"
                aria-labelledby="tab-play"
              >
                <p className="view-subtitle">
                  {t('playSubtitle') || 'Choose a game and a layout to start playing.'}
                </p>
                <div
                  className="category-tabs"
                  role="tablist"
                  aria-label="Game categories"
                >
                  <button
                    type="button"
                    id="tab-sports"
                    role="tab"
                    onClick={() => setGameCategory('sports')}
                    className={gameCategory === 'sports' ? 'active' : ''}
                    aria-selected={gameCategory === 'sports'}
                    aria-controls="panel-sports"
                  >
                    <span aria-hidden="true">⚽</span>
                    <span>{t('sports')}</span>
                  </button>
                  <button
                    type="button"
                    id="tab-casino"
                    role="tab"
                    onClick={() => setGameCategory('casino')}
                    className={gameCategory === 'casino' ? 'active' : ''}
                    aria-selected={gameCategory === 'casino'}
                    aria-controls="panel-casino"
                  >
                    <span aria-hidden="true">🎰</span>
                    <span>{t('casino')}</span>
                  </button>
                  <button
                    type="button"
                    id="tab-prediction"
                    role="tab"
                    onClick={() => setGameCategory('prediction')}
                    className={gameCategory === 'prediction' ? 'active' : ''}
                    aria-selected={gameCategory === 'prediction'}
                    aria-controls="panel-prediction"
                  >
                    <span aria-hidden="true">🔮</span>
                    <span>{t('predictionMarkets')}</span>
                  </button>
                </div>

                {(gameCategory === 'sports' || gameCategory === 'casino') && (
                  <div className="layout-toggle">
                    <button
                      type="button"
                      className={layoutStyle === 'enhanced' ? 'active' : ''}
                      onClick={() => setLayoutStyle('enhanced')}
                      title={t('enhancedLayoutTooltip') || 'Use the detailed Enhanced layout with full controls.'}
                    >
                      {t('enhancedLayout')}
                    </button>
                    <button
                      type="button"
                      className={layoutStyle === 'modern' ? 'active' : ''}
                      onClick={() => setLayoutStyle('modern')}
                      title={t('modernLayoutTooltip') || 'Use the streamlined Modern layout for quicker play.'}
                    >
                      {t('modernLayout')}
                    </button>
                  </div>
                )}

                {gameCategory === 'sports' && (
                  <section
                    id="panel-sports"
                    role="tabpanel"
                    aria-labelledby="tab-sports"
                  >
                    <Suspense fallback={<LoadingSpinner />}>
                    {layoutStyle === 'modern' ? (
                      <ModernSportsBetting
                        placeSportsBet={placeSportsBet}
                        isApproving={isApproving}
                        loading={loading}
                        bettingAddress={BETTING_ADDRESS}
                      />
                    ) : (
                      <EnhancedSportsBetting
                        placeSportsBet={placeSportsBet}
                        isApproving={isApproving}
                        loading={loading}
                        bettingAddress={BETTING_ADDRESS}
                      />
                    )}
                    </Suspense>
                  </section>
                )}

                {gameCategory === 'casino' && (
                  <section
                    id="panel-casino"
                    role="tabpanel"
                    aria-labelledby="tab-casino"
                  >
                    <Suspense fallback={<LoadingSpinner />}>
                    {layoutStyle === 'modern' ? (
                      <ModernCasino
                        playCasino={playCasino}
                        isApproving={isApproving}
                        loading={loading}
                        addresses={{
                          DICE_ADDRESS,
                          FLIP_ADDRESS,
                          ROULETTE_ADDRESS,
                          BACCARAT_ADDRESS,
                          BLACKJACK_ADDRESS,
                          SLOTS_ADDRESS
                        }}
                      />
                    ) : (
                      <EnhancedCasino
                        playCasino={playCasino}
                        isApproving={isApproving}
                        loading={loading}
                        account={account}
                        addresses={{
                          DICE_ADDRESS,
                          FLIP_ADDRESS,
                          ROULETTE_ADDRESS,
                          BACCARAT_ADDRESS,
                          BLACKJACK_ADDRESS,
                          SLOTS_ADDRESS
                        }}
                      />
                    )}
                    </Suspense>
                  </section>
                )}

                {gameCategory === 'prediction' && (
                  <section
                    id="panel-prediction"
                    role="tabpanel"
                    aria-labelledby="tab-prediction"
                  >
                    <Suspense fallback={<LoadingSpinner />}>
                    <PredictionMarkets
                      signer={signer}
                      account={account}
                      contractAddresses={CONTRACT_ADDRESSES}
                    />
                    </Suspense>
                  </section>
                )}
              </section>
            )}

              {activeView === 'history' && (
                <section
                  id="panel-history"
                  role="tabpanel"
                  aria-labelledby="tab-history"
                >
                  {provider && signer && contracts ? (
                    <Suspense fallback={<LoadingSpinner />}>
                    <TransactionHistory
                      provider={provider}
                      signer={signer}
                      contracts={contracts}
                    />
                    </Suspense>
                  ) : (
                    <div className="view-placeholder">
                      {t('historyUnavailable')}
                    </div>
                  )}
                </section>
              )}

              {activeView === 'admin' && (
                <section
                  id="panel-admin"
                  role="tabpanel"
                  aria-labelledby="tab-admin"
                >
                  {provider && signer && contracts ? (
                    <AdminPanel
                      provider={provider}
                      signer={signer}
                      contracts={contracts}
                      account={account}
                    />
                  ) : (
                    <div className="view-placeholder">
                      {t('adminUnavailable')}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

// Wrap with LanguageProvider
function App() {
  return (
    <AppContent />
  );
}

export default App;

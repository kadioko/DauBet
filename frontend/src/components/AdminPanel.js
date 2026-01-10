import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ethers } from 'ethers';
import './AdminPanel.css';

const AdminPanel = ({ provider, signer, contracts, account }) => {
  const { t } = useLanguage();
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [contractStates, setContractStates] = useState({});
  const [activeTab, setActiveTab] = useState('overview');
  const [actionLoading, setActionLoading] = useState(false);

  const contractList = [
    { key: 'diceRoll', name: 'Dice Roll', contract: contracts?.diceRoll },
    { key: 'coinFlip', name: 'Coin Flip', contract: contracts?.coinFlip },
    { key: 'roulette', name: 'Roulette', contract: contracts?.roulette },
    { key: 'baccarat', name: 'Baccarat', contract: contracts?.baccarat },
    { key: 'blackjack', name: 'Blackjack', contract: contracts?.blackjack },
    { key: 'slots', name: 'Slots', contract: contracts?.slots },
    { key: 'sportsBetting', name: 'Sports Betting', contract: contracts?.sportsBetting },
    { key: 'predictionMarkets', name: 'Prediction Markets', contract: contracts?.predictionMarkets }
  ];

  useEffect(() => {
    if (signer && contracts && account) {
      checkOwnership();
      loadPlatformStats();
    }
  }, [signer, contracts, account]);

  const checkOwnership = async () => {
    try {
      setLoading(true);
      // Check if connected account is owner of at least one contract
      const ownerChecks = await Promise.all(
        contractList.map(async ({ contract }) => {
          if (contract) {
            try {
              const owner = await contract.owner();
              return owner.toLowerCase() === account.toLowerCase();
            } catch {
              return false;
            }
          }
          return false;
        })
      );
      
      setIsOwner(ownerChecks.some(check => check));
      setLoading(false);
    } catch (error) {
      console.error('Error checking ownership:', error);
      setLoading(false);
    }
  };

  const loadPlatformStats = async () => {
    try {
      const newStats = {};
      const states = {};

      for (const { key, contract } of contractList) {
        if (contract) {
          try {
            // Get contract balance
            const balance = await contracts.tzs.balanceOf(await contract.getAddress());
            
            // Get paused state
            const paused = await contract.paused();
            
            // Get minBet if exists
            let minBet = 'N/A';
            try {
              const minBetValue = await contract.minBet();
              minBet = ethers.formatEther(minBetValue);
            } catch {}

            states[key] = {
              address: await contract.getAddress(),
              balance: ethers.formatEther(balance),
              paused,
              minBet
            };
          } catch (error) {
            console.error(`Error loading ${key}:`, error);
          }
        }
      }

      // Calculate total platform stats
      const totalBalance = Object.values(states).reduce(
        (sum, state) => sum + parseFloat(state.balance || 0),
        0
      );

      newStats.totalBalance = totalBalance;
      newStats.activeContracts = Object.keys(states).length;
      newStats.pausedContracts = Object.values(states).filter(s => s.paused).length;

      setStats(newStats);
      setContractStates(states);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handlePauseToggle = async (contractKey) => {
    try {
      setActionLoading(true);
      const contract = contractList.find(c => c.key === contractKey)?.contract;
      
      if (!contract) return;

      const isPaused = contractStates[contractKey]?.paused;
      
      const tx = isPaused ? await contract.unpause() : await contract.pause();
      await tx.wait();
      
      alert(`Contract ${isPaused ? 'unpaused' : 'paused'} successfully!`);
      await loadPlatformStats();
      setActionLoading(false);
    } catch (error) {
      console.error('Error toggling pause:', error);
      alert('Error: ' + (error.reason || error.message));
      setActionLoading(false);
    }
  };

  const handleSetMinBet = async (contractKey, newMinBet) => {
    try {
      setActionLoading(true);
      const contract = contractList.find(c => c.key === contractKey)?.contract;
      
      if (!contract) return;

      const amount = ethers.parseEther(newMinBet);
      const tx = await contract.setMinBet(amount);
      await tx.wait();
      
      alert('Minimum bet updated successfully!');
      await loadPlatformStats();
      setActionLoading(false);
    } catch (error) {
      console.error('Error setting min bet:', error);
      alert('Error: ' + (error.reason || error.message));
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (contractKey, amount) => {
    try {
      setActionLoading(true);
      const contract = contractList.find(c => c.key === contractKey)?.contract;
      
      if (!contract) return;

      const withdrawAmount = ethers.parseEther(amount);
      const tx = await contract.withdraw(withdrawAmount);
      await tx.wait();
      
      alert('Withdrawal successful!');
      await loadPlatformStats();
      setActionLoading(false);
    } catch (error) {
      console.error('Error withdrawing:', error);
      alert('Error: ' + (error.reason || error.message));
      setActionLoading(false);
    }
  };

  const emergencyPauseAll = async () => {
    if (!window.confirm('Are you sure you want to pause ALL contracts? This is an emergency action.')) {
      return;
    }

    try {
      setActionLoading(true);
      const pausePromises = contractList.map(async ({ contract, name }) => {
        if (contract) {
          try {
            const paused = await contract.paused();
            if (!paused) {
              const tx = await contract.pause();
              await tx.wait();
              return { name, success: true };
            }
          } catch (error) {
            return { name, success: false, error: error.message };
          }
        }
        return { name, success: false, error: 'Contract not found' };
      });

      const results = await Promise.all(pausePromises);
      console.log('Emergency pause results:', results);
      
      alert('Emergency pause completed! Check console for details.');
      await loadPlatformStats();
      setActionLoading(false);
    } catch (error) {
      console.error('Error in emergency pause:', error);
      alert('Error: ' + error.message);
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-panel">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>🔎 {t('checkingAdminAccess') || 'Checking admin privileges...'}</p>
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="admin-panel">
        <div className="access-denied">
          <div className="denied-icon">🔒</div>
          <h2>{t('adminAccessDeniedTitle') || 'Access Denied'}</h2>
          <p>{t('adminAccessDeniedBody') || 'You must be the contract owner to access the admin panel.'}</p>
          <p className="hint">{t('adminAccessHint') || 'Connected as:'} {account?.substring(0, 10)}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <div className="admin-title">
          <h1>🎛️ Admin Dashboard</h1>
          <p className="admin-subtitle">
            {t('adminSubtitle') || 'Manage platform risk, liquidity, and contract health.'}
          </p>
        </div>
        <div className="admin-actions">
          <button className="refresh-btn" onClick={loadPlatformStats}>
            🔄 Refresh
          </button>
          <button
            className="emergency-btn"
            onClick={emergencyPauseAll}
            disabled={actionLoading}
            title={t('adminEmergencyTooltip') || 'Pause all contracts in case of an emergency.'}
          >
            🚨 Emergency Pause All
          </button>
        </div>
      </div>

      {/* Platform Overview Stats */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <div className="stat-label">Total Platform Balance</div>
            <div className="stat-value">{stats.totalBalance?.toFixed(2) || '0'} TZS</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-label">Active Contracts</div>
            <div className="stat-value">{stats.activeContracts || 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏸️</div>
          <div className="stat-content">
            <div className="stat-label">Paused Contracts</div>
            <div className="stat-value">{stats.pausedContracts || 0}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'controls' ? 'active' : ''}`}
          onClick={() => setActiveTab('controls')}
        >
          Controls
        </button>
        <button
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="contracts-grid">
            {contractList.map(({ key, name, contract }) => {
              const state = contractStates[key];
              if (!state) return null;

              return (
                <div key={key} className="contract-card">
                  <div className="contract-header">
                    <h3>{name}</h3>
                    <span className={`status-badge ${state.paused ? 'paused' : 'active'}`}>
                      {state.paused ? '⏸️ Paused' : '✅ Active'}
                    </span>
                  </div>
                  <div className="contract-details">
                    <div className="detail-row">
                      <span className="detail-label">Balance:</span>
                      <span className="detail-value">{parseFloat(state.balance).toFixed(2)} TZS</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Min Bet:</span>
                      <span className="detail-value">{state.minBet} TZS</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Address:</span>
                      <span className="detail-value address">{state.address?.substring(0, 10)}...</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'controls' && (
          <div className="controls-section">
            {contractList.map(({ key, name }) => {
              const state = contractStates[key];
              if (!state) return null;

              return (
                <div key={key} className="control-card">
                  <h3>{name}</h3>
                  <div className="control-actions">
                    <button
                      className={`control-btn ${state.paused ? 'unpause' : 'pause'}`}
                      onClick={() => handlePauseToggle(key)}
                      disabled={actionLoading}
                      title={state.paused
                        ? (t('adminUnpauseTooltip') || 'Resume this game so it can accept new bets again.')
                        : (t('adminPauseTooltip') || 'Pause this game to stop accepting new bets.')}
                    >
                      {state.paused ? '▶️ Unpause' : '⏸️ Pause'}
                    </button>
                    <button
                      className="control-btn settings"
                      onClick={() => {
                        const newMin = prompt('Enter new minimum bet (TZS):', state.minBet);
                        if (newMin) handleSetMinBet(key, newMin);
                      }}
                      disabled={actionLoading}
                      title={t('adminSetMinBetTooltip') || 'Update the minimum bet size for this game.'}
                    >
                      ⚙️ Set Min Bet
                    </button>
                    <button
                      className="control-btn withdraw"
                      onClick={() => {
                        const amount = prompt(`Enter amount to withdraw (Max: ${state.balance} TZS):`, '0');
                        if (amount) handleWithdraw(key, amount);
                      }}
                      disabled={actionLoading}
                      title={t('adminWithdrawTooltip') || 'Withdraw TZS from this game contract to the owner wallet.'}
                    >
                      💸 Withdraw
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-section">
            <div className="setting-card">
              <h3>Platform Settings</h3>
              <p>Configure global platform parameters</p>
              <div className="setting-actions">
                <button className="setting-btn" disabled>
                  🔧 Coming Soon: Platform Fees
                </button>
                <button className="setting-btn" disabled>
                  👥 Coming Soon: User Management
                </button>
                <button className="setting-btn" disabled>
                  📈 Coming Soon: Analytics Integration
                </button>
              </div>
            </div>
            <div className="setting-card">
              <h3>Security</h3>
              <p>Security and access control settings</p>
              <div className="setting-actions">
                <button
                  className="setting-btn danger"
                  onClick={emergencyPauseAll}
                  title={t('adminEmergencyTooltip') || 'Pause all contracts in case of an emergency.'}
                >
                  🚨 Emergency Pause All Contracts
                </button>
                <button className="setting-btn" disabled>
                  🔐 Coming Soon: Multi-Sig Setup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;

import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // Wallet state
  const [account, setAccount] = useState(null);
  const [signer, setSigner] = useState(null);
  const [provider, setProvider] = useState(null);
  const [network, setNetwork] = useState(null);
  const [balance, setBalance] = useState('0');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Notification helpers
  const showError = useCallback((message, duration = 5000) => {
    setError(message);
    setSuccess(null);
    if (duration > 0) {
      setTimeout(() => setError(null), duration);
    }
  }, []);

  const showSuccess = useCallback((message, duration = 5000) => {
    setSuccess(message);
    setError(null);
    if (duration > 0) {
      setTimeout(() => setSuccess(null), duration);
    }
  }, []);

  const clearNotifications = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  // Wallet helpers
  const updateWallet = useCallback((walletData) => {
    if (walletData.account !== undefined) setAccount(walletData.account);
    if (walletData.signer !== undefined) setSigner(walletData.signer);
    if (walletData.provider !== undefined) setProvider(walletData.provider);
    if (walletData.network !== undefined) setNetwork(walletData.network);
    if (walletData.balance !== undefined) setBalance(walletData.balance);
  }, []);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setSigner(null);
    setProvider(null);
    setNetwork(null);
    setBalance('0');
  }, []);

  const value = {
    // Wallet state
    account,
    signer,
    provider,
    network,
    balance,
    isConnected: !!account,

    // UI state
    isLoading,
    error,
    success,

    // Actions
    setIsLoading,
    showError,
    showSuccess,
    clearNotifications,
    updateWallet,
    disconnectWallet,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;

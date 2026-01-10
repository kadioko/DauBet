import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ethers } from 'ethers';
import './TransactionHistory.css';

const TransactionHistory = ({ provider, signer, contracts }) => {
  const { t } = useLanguage();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterGame, setFilterGame] = useState('all');
  const [filterResult, setFilterResult] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('date-desc');
  
  const ITEMS_PER_PAGE = 10;

  const gameNames = {
    DiceRoll: 'Dice Roll',
    CoinFlip: 'Coin Flip',
    Roulette: 'Roulette',
    Baccarat: 'Baccarat',
    Blackjack: 'Blackjack',
    Slots: 'Slots',
    SportsBetting: 'Sports Betting',
    PredictionMarkets: 'Prediction Markets'
  };

  useEffect(() => {
    if (provider && signer && contracts) {
      loadTransactionHistory();
    }
  }, [provider, signer, contracts]);

  useEffect(() => {
    filterAndSortTransactions();
  }, [transactions, filterGame, filterResult, searchTerm, sortBy]);

  const loadTransactionHistory = async () => {
    try {
      setLoading(true);
      const userAddress = await signer.getAddress();
      const allTransactions = [];

      // Fetch events from each contract
      const contractList = [
        { name: 'DiceRoll', contract: contracts.diceRoll },
        { name: 'CoinFlip', contract: contracts.coinFlip },
        { name: 'Roulette', contract: contracts.roulette },
        { name: 'Baccarat', contract: contracts.baccarat },
        { name: 'Blackjack', contract: contracts.blackjack },
        { name: 'Slots', contract: contracts.slots }
      ];

      for (const { name, contract } of contractList) {
        if (contract) {
          try {
            const filter = contract.filters.BetPlaced(userAddress);
            const events = await contract.queryFilter(filter);
            
            for (const event of events) {
              const block = await provider.getBlock(event.blockNumber);
              const tx = await provider.getTransaction(event.transactionHash);
              
              allTransactions.push({
                id: event.transactionHash + '-' + event.logIndex,
                game: name,
                type: 'bet',
                hash: event.transactionHash,
                amount: ethers.formatEther(event.args.amount || event.args[1] || '0'),
                timestamp: block.timestamp * 1000,
                blockNumber: event.blockNumber,
                gasUsed: tx.gasLimit ? ethers.formatUnits(tx.gasLimit, 'gwei') : 'N/A',
                status: 'completed',
                result: 'pending' // Will be updated when we fetch result events
              });
            }

            // Fetch result events to update win/loss status
            const resultEvents = await fetchResultEvents(contract, name, userAddress);
            resultEvents.forEach(result => {
              const matchingTx = allTransactions.find(tx => 
                tx.hash === result.hash && tx.game === name
              );
              if (matchingTx) {
                matchingTx.result = result.win ? 'win' : 'loss';
                matchingTx.payout = result.payout;
              }
            });
          } catch (error) {
            console.error(`Error loading ${name} transactions:`, error);
          }
        }
      }

      // Sort by most recent first
      allTransactions.sort((a, b) => b.timestamp - a.timestamp);
      
      setTransactions(allTransactions);
      setLoading(false);
    } catch (error) {
      console.error('Error loading transaction history:', error);
      setLoading(false);
    }
  };

  const fetchResultEvents = async (contract, gameName, userAddress) => {
    const results = [];
    try {
      let eventName = 'GameResult';
      if (gameName === 'Slots') eventName = 'SpinResult';
      if (gameName === 'Baccarat') eventName = 'HandResult';
      
      const filter = contract.filters[eventName](userAddress);
      const events = await contract.queryFilter(filter);
      
      events.forEach(event => {
        results.push({
          hash: event.transactionHash,
          win: event.args.win || false,
          payout: event.args.payout ? ethers.formatEther(event.args.payout) : '0'
        });
      });
    } catch (error) {
      console.log(`No result events for ${gameName}`);
    }
    return results;
  };

  const filterAndSortTransactions = () => {
    let filtered = [...transactions];

    // Filter by game
    if (filterGame !== 'all') {
      filtered = filtered.filter(tx => tx.game === filterGame);
    }

    // Filter by result
    if (filterResult !== 'all') {
      filtered = filtered.filter(tx => tx.result === filterResult);
    }

    // Search
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.game.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.amount.includes(searchTerm)
      );
    }

    // Sort
    switch (sortBy) {
      case 'date-desc':
        filtered.sort((a, b) => b.timestamp - a.timestamp);
        break;
      case 'date-asc':
        filtered.sort((a, b) => a.timestamp - b.timestamp);
        break;
      case 'amount-desc':
        filtered.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
        break;
      case 'amount-asc':
        filtered.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
        break;
      default:
        break;
    }

    setFilteredTransactions(filtered);
    setCurrentPage(1);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Game', 'Type', 'Amount (TZS)', 'Result', 'Payout (TZS)', 'Transaction Hash'];
    const rows = filteredTransactions.map(tx => [
      new Date(tx.timestamp).toLocaleString(),
      gameNames[tx.game] || tx.game,
      tx.type,
      tx.amount,
      tx.result,
      tx.payout || '0',
      tx.hash
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daubet-transactions-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const calculateStats = () => {
    const totalBets = filteredTransactions.length;
    const wins = filteredTransactions.filter(tx => tx.result === 'win').length;
    const losses = filteredTransactions.filter(tx => tx.result === 'loss').length;
    const totalWagered = filteredTransactions.reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
    const totalWon = filteredTransactions
      .filter(tx => tx.result === 'win')
      .reduce((sum, tx) => sum + parseFloat(tx.payout || 0), 0);
    const netProfit = totalWon - totalWagered;
    const winRate = totalBets > 0 ? (wins / totalBets * 100).toFixed(1) : 0;

    return { totalBets, wins, losses, totalWagered, totalWon, netProfit, winRate };
  };

  const stats = calculateStats();

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getResultBadge = (result) => {
    const badges = {
      win: { text: t('win') || 'Win', className: 'badge-win' },
      loss: { text: t('loss') || 'Loss', className: 'badge-loss' },
      pending: { text: t('pending') || 'Pending', className: 'badge-pending' }
    };
    return badges[result] || badges.pending;
  };

  if (loading) {
    return (
      <div className="transaction-history">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>{t('loadingTransactions') || 'Loading transactions...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-history">
      <div className="history-header">
        <div className="history-title">
          <h2>📊 {t('transactionHistory') || 'Transaction History'}</h2>
          <p className="history-subtitle">
            {t('historySubtitle') || 'Track your performance over time across every game.'}
          </p>
        </div>
        <button className="refresh-btn" onClick={loadTransactionHistory}>
          🔄 {t('refresh') || 'Refresh'}
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">{t('totalBets') || 'Total Bets'}</div>
          <div className="stat-value">{stats.totalBets}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t('winRate') || 'Win Rate'}</div>
          <div className="stat-value">{stats.winRate}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t('totalWagered') || 'Total Wagered'}</div>
          <div className="stat-value">{stats.totalWagered.toFixed(2)} TZS</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{t('netProfit') || 'Net Profit/Loss'}</div>
          <div className={`stat-value ${stats.netProfit >= 0 ? 'profit' : 'loss'}`}>
            {stats.netProfit >= 0 ? '+' : ''}{stats.netProfit.toFixed(2)} TZS
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-container">
        <div className="filter-group">
          <label>{t('game') || 'Game'}:</label>
          <select value={filterGame} onChange={(e) => setFilterGame(e.target.value)}>
            <option value="all">{t('allGames') || 'All Games'}</option>
            {Object.entries(gameNames).map(([key, name]) => (
              <option key={key} value={key}>{name}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>{t('result') || 'Result'}:</label>
          <select value={filterResult} onChange={(e) => setFilterResult(e.target.value)}>
            <option value="all">{t('allResults') || 'All Results'}</option>
            <option value="win">{t('wins') || 'Wins'}</option>
            <option value="loss">{t('losses') || 'Losses'}</option>
            <option value="pending">{t('pending') || 'Pending'}</option>
          </select>
        </div>

        <div className="filter-group">
          <label>{t('sortBy') || 'Sort By'}:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date-desc">{t('newestFirst') || 'Newest First'}</option>
            <option value="date-asc">{t('oldestFirst') || 'Oldest First'}</option>
            <option value="amount-desc">{t('highestAmount') || 'Highest Amount'}</option>
            <option value="amount-asc">{t('lowestAmount') || 'Lowest Amount'}</option>
          </select>
        </div>

        <div className="filter-group search-group">
          <label>{t('search') || 'Search'}:</label>
          <input
            type="text"
            placeholder={t('searchPlaceholder') || 'Search by hash, game...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <button
          className="export-btn"
          onClick={exportToCSV}
          title={t('exportCsvTooltip') || 'Download your current filtered history as a CSV file.'}
        >
          📥 {t('exportCSV') || 'Export CSV'}
        </button>
      </div>

      {/* Transactions Table */}
      {paginatedTransactions.length === 0 ? (
        <div className="no-transactions">
          <p>🎲 {t('noTransactions') || 'No bets yet'}</p>
          <p className="hint">{t('startPlaying') || 'Place your first bet to see it appear here.'}</p>
        </div>
      ) : (
        <>
          <div className="transactions-table">
            <table>
              <thead>
                <tr>
                  <th>{t('date') || 'Date'}</th>
                  <th>{t('game') || 'Game'}</th>
                  <th>{t('amount') || 'Amount'}</th>
                  <th>{t('result') || 'Result'}</th>
                  <th>{t('payout') || 'Payout'}</th>
                  <th>{t('transaction') || 'Transaction'}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTransactions.map((tx) => {
                  const badge = getResultBadge(tx.result);
                  return (
                    <tr key={tx.id}>
                      <td>{formatDate(tx.timestamp)}</td>
                      <td>
                        <span className="game-badge">{gameNames[tx.game] || tx.game}</span>
                      </td>
                      <td className="amount-cell">{parseFloat(tx.amount).toFixed(2)} TZS</td>
                      <td>
                        <span className={`result-badge ${badge.className}`}>
                          {badge.text}
                        </span>
                      </td>
                      <td className="payout-cell">
                        {tx.payout ? `${parseFloat(tx.payout).toFixed(2)} TZS` : '-'}
                      </td>
                      <td className="hash-cell">
                        <a
                          href={`https://basescan.org/tx/${tx.hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hash-link"
                        >
                          {tx.hash.substring(0, 10)}...{tx.hash.substring(tx.hash.length - 8)}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                ← {t('previous') || 'Previous'}
              </button>
              <span className="page-info">
                {t('page') || 'Page'} {currentPage} {t('of') || 'of'} {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                {t('next') || 'Next'} →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TransactionHistory;

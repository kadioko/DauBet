import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ethers } from 'ethers';
import './MarketCard.css';

const MarketCard = ({ market, signer, contractAddress, tzsAddress, onUpdate }) => {
  const { t } = useLanguage();
  const [selectedOutcome, setSelectedOutcome] = useState(0);
  const [betAmount, setBetAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [showBetDialog, setShowBetDialog] = useState(false);
  const [needsApproval, setNeedsApproval] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [allowance, setAllowance] = useState('0');

  const PREDICTION_MARKETS_ABI = [
    "function placeBet(uint256, uint256, uint256)",
    "function calculateShares(uint256, uint256, uint256) view returns (uint256)"
  ];

  const TZS_ABI = [
    "function allowance(address, address) view returns (uint256)",
    "function approve(address, uint256) returns (bool)"
  ];

  const formatTimeRemaining = (closingTime) => {
    const now = new Date();
    const diff = closingTime - now;
    
    if (diff <= 0) return t('marketClosed');
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 0: return '#4CAF50'; // Active - Green
      case 1: return '#FF9800'; // Closed - Orange  
      case 2: return '#2196F3'; // Resolved - Blue
      case 3: return '#F44336'; // Disputed - Red
      default: return '#757575'; // Unknown - Gray
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0: return t('active');
      case 1: return t('closed');
      case 2: return t('resolved');
      case 3: return t('disputed');
      default: return t('unknown');
    }
  };

  const getCategoryIcon = (category) => {
    const icons = ['⚽', '🏛️', '₿', '🎬', '🌤️', '📈', '🔬'];
    return icons[category] || '❓';
  };

  const checkAllowance = async (amount) => {
    if (!tzsAddress || !signer) return false;
    
    try {
      const tokenContract = new ethers.Contract(tzsAddress, TZS_ABI, signer);
      const userAddress = await signer.getAddress();
      const currentAllowance = await tokenContract.allowance(userAddress, contractAddress);
      
      setAllowance(ethers.formatEther(currentAllowance));
      
      const amountWei = ethers.parseEther(amount.toString());
      const needsApproval = currentAllowance < amountWei;
      setNeedsApproval(needsApproval);
      
      return !needsApproval;
    } catch (error) {
      console.error('Error checking allowance:', error);
      return false;
    }
  };

  const handleApprove = async () => {
    if (!betAmount || parseFloat(betAmount) <= 0) return;
    
    try {
      setIsApproving(true);
      
      const tokenContract = new ethers.Contract(tzsAddress, TZS_ABI, signer);
      const amount = ethers.parseEther(betAmount);
      
      // Approve double the bet amount for convenience (avoid multiple approvals)
      const approvalAmount = amount * 2n;
      
      const tx = await tokenContract.approve(contractAddress, approvalAmount);
      await tx.wait();
      
      setNeedsApproval(false);
      setAllowance(ethers.formatEther(approvalAmount));
      
      // Auto-proceed to bet after approval
      handlePlaceBet();
    } catch (error) {
      console.error('Error approving tokens:', error);
      alert(t('approveFailed') + ': ' + (error.reason || error.message));
    } finally {
      setIsApproving(false);
    }
  };

  const handlePlaceBet = async () => {
    if (!betAmount || parseFloat(betAmount) <= 0) return;

    // Check if approval is needed
    const hasAllowance = await checkAllowance(betAmount);
    if (!hasAllowance) {
      setNeedsApproval(true);
      return;
    }

    try {
      setIsLoading(true);
      
      const contract = new ethers.Contract(contractAddress, PREDICTION_MARKETS_ABI, signer);
      const amount = ethers.parseEther(betAmount);
      
      const tx = await contract.placeBet(market.id, selectedOutcome, amount);
      await tx.wait();
      
      setBetAmount('');
      setShowBetDialog(false);
      setNeedsApproval(false);
      onUpdate();
    } catch (error) {
      console.error('Error placing bet:', error);
      alert(t('betFailed') + ': ' + (error.reason || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePotentialWinnings = () => {
    if (!betAmount || !market.odds[selectedOutcome]) return '0';
    
    const bet = parseFloat(betAmount);
    const probability = parseFloat(market.odds[selectedOutcome]);
    
    if (probability === 0) return '0';
    
    // Simplified calculation - in practice would use AMM pricing
    const potentialWinnings = bet / probability;
    return potentialWinnings.toFixed(2);
  };

  return (
    <div className="market-card">
      <div className="market-header">
        <div className="market-category">
          <span className="category-icon">{getCategoryIcon(market.category)}</span>
          <span className="category-name">{t('categoryName' + market.category)}</span>
        </div>
        
        <div className="market-status" style={{ backgroundColor: getStatusColor(market.status) }}>
          {getStatusText(market.status)}
        </div>
      </div>

      <div className="market-content">
        <h3 className="market-title">{market.title}</h3>
        <p className="market-description">{market.description}</p>
        
        {market.imageUrl && (
          <div className="market-image">
            <img src={market.imageUrl} alt={market.title} />
          </div>
        )}

        <div className="market-info">
          <div className="info-item">
            <span className="info-label">{t('totalVolume')}</span>
            <span className="info-value">{parseFloat(market.totalVolume).toFixed(2)} TZS</span>
          </div>
          
          <div className="info-item">
            <span className="info-label">{t('timeRemaining')}</span>
            <span className="info-value">{formatTimeRemaining(market.closingTime)}</span>
          </div>
        </div>

        <div className="outcomes-section">
          <h4>{t('outcomes')}</h4>
          <div className="outcomes-grid">
            {market.outcomes.map((outcome, index) => {
              const probability = parseFloat(market.odds[index] || 0);
              const percentage = (probability * 100).toFixed(1);
              
              return (
                <div 
                  key={index}
                  className={`outcome-card ${selectedOutcome === index ? 'selected' : ''}`}
                  onClick={() => setSelectedOutcome(index)}
                >
                  <div className="outcome-name">{outcome}</div>
                  <div className="outcome-probability">{percentage}%</div>
                  <div className="outcome-volume">
                    {parseFloat(ethers.formatEther(market.totalBets[index] || 0)).toFixed(2)} TZS
                  </div>
                  
                  <div className="probability-bar">
                    <div 
                      className="probability-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {market.tags && market.tags.length > 0 && (
          <div className="market-tags">
            {market.tags.map((tag, index) => (
              <span key={index} className="market-tag">#{tag}</span>
            ))}
          </div>
        )}
      </div>

      <div className="market-actions">
        {market.status === 0 ? (
          <button 
            className="bet-button"
            onClick={() => setShowBetDialog(true)}
            disabled={isLoading}
          >
            {isLoading ? t('processing') : t('placeBet')}
          </button>
        ) : market.status === 2 ? (
          <button className="claim-button">
            {t('claimWinnings')}
          </button>
        ) : (
          <button className="disabled-button" disabled>
            {getStatusText(market.status)}
          </button>
        )}
      </div>

      {showBetDialog && (
        <div className="bet-dialog-overlay" onClick={() => setShowBetDialog(false)}>
          <div className="bet-dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>{t('placeBet')}</h3>
              <button className="close-button" onClick={() => setShowBetDialog(false)}>×</button>
            </div>
            
            <div className="dialog-content">
              <div className="selected-outcome">
                <span className="outcome-label">{t('selectedOutcome')}:</span>
                <span className="outcome-name">{market.outcomes[selectedOutcome]}</span>
                <span className="outcome-odds">{(parseFloat(market.odds[selectedOutcome]) * 100).toFixed(1)}%</span>
              </div>
              
              <div className="bet-input-section">
                <label htmlFor="betAmount">{t('betAmount')} (TZS)</label>
                <input
                  id="betAmount"
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  placeholder={t('enterAmount')}
                  min="1"
                  step="0.1"
                />
              </div>
              
              <div className="potential-winnings">
                <span className="winnings-label">{t('potentialWinnings')}:</span>
                <span className="winnings-amount">{calculatePotentialWinnings()} TZS</span>
              </div>
            </div>
            
            <div className="dialog-actions">
              <button 
                className="cancel-button"
                onClick={() => setShowBetDialog(false)}
                disabled={isLoading || isApproving}
              >
                {t('cancel')}
              </button>
              {needsApproval ? (
                <button 
                  className="approve-button"
                  onClick={handleApprove}
                  disabled={!betAmount || parseFloat(betAmount) <= 0 || isApproving}
                >
                  {isApproving ? t('approving') : t('approveTZS')}
                </button>
              ) : (
                <button 
                  className="confirm-button"
                  onClick={handlePlaceBet}
                  disabled={!betAmount || parseFloat(betAmount) <= 0 || isLoading}
                >
                  {isLoading ? t('processing') : t('confirmBet')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketCard;

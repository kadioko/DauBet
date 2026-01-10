import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import './ConfirmDialog.css';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, amount, game }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content" onClick={e => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>{title}</h3>
          <button className="dialog-close" onClick={onClose}>×</button>
        </div>
        
        <div className="dialog-body">
          <p>{message}</p>
          {amount && (
            <div className="bet-summary">
              <div className="bet-item">
                <span className="bet-label">{t('amount')}:</span>
                <span className="bet-value">{amount} TZS</span>
              </div>
              {game && (
                <div className="bet-item">
                  <span className="bet-label">{t('game')}:</span>
                  <span className="bet-value">{game}</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="dialog-footer">
          <button className="dialog-button cancel" onClick={onClose}>
            {t('cancel')}
          </button>
          <button className="dialog-button confirm" onClick={onConfirm}>
            {t('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;

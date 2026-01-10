import React from 'react';
import './LoadingSkeleton.css';

const LoadingSkeleton = ({ type = 'game-card', count = 1 }) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'game-card':
        return (
          <div className="skeleton-game-card">
            <div className="skeleton-title"></div>
            <div className="skeleton-description"></div>
            <div className="skeleton-input"></div>
            <div className="skeleton-input"></div>
            <div className="skeleton-button"></div>
          </div>
        );
      
      case 'wallet-info':
        return (
          <div className="skeleton-wallet">
            <div className="skeleton-title"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text"></div>
          </div>
        );
      
      case 'balance':
        return (
          <div className="skeleton-balance">
            <div className="skeleton-text short"></div>
          </div>
        );
      
      default:
        return (
          <div className="skeleton-default">
            <div className="skeleton-line"></div>
            <div className="skeleton-line short"></div>
          </div>
        );
    }
  };

  return (
    <div className="loading-skeleton">
      {Array.from({ length: count }, (_, index) => (
        <React.Fragment key={index}>
          {renderSkeleton()}
        </React.Fragment>
      ))}
    </div>
  );
};

export default LoadingSkeleton;

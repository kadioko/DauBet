// Analytics and error tracking utilities

const ANALYTICS_ID = process.env.REACT_APP_ANALYTICS_ID;
const SENTRY_DSN = process.env.REACT_APP_SENTRY_DSN;

// Initialize analytics (call once on app load)
export const initAnalytics = () => {
  if (ANALYTICS_ID) {
    // Google Analytics or similar
    console.log('[Analytics] Initialized with ID:', ANALYTICS_ID);
  }
  
  if (SENTRY_DSN) {
    // Sentry error tracking
    console.log('[Sentry] Initialized');
  }
};

// Track page views
export const trackPageView = (pageName) => {
  if (!ANALYTICS_ID) return;
  
  console.log('[Analytics] Page view:', pageName);
  // Implementation: gtag('event', 'page_view', { page_title: pageName });
};

// Track events
export const trackEvent = (eventName, properties = {}) => {
  if (!ANALYTICS_ID) return;
  
  console.log('[Analytics] Event:', eventName, properties);
  // Implementation: gtag('event', eventName, properties);
};

// Track wallet connection
export const trackWalletConnect = (address, network) => {
  trackEvent('wallet_connected', {
    address: address?.slice(0, 10) + '...',
    network,
  });
};

// Track game plays
export const trackGamePlay = (gameType, amount, outcome) => {
  trackEvent('game_played', {
    game_type: gameType,
    bet_amount: amount,
    outcome,
  });
};

// Track betting
export const trackBetPlaced = (betType, amount, odds) => {
  trackEvent('bet_placed', {
    bet_type: betType,
    amount,
    odds,
  });
};

// Track predictions
export const trackPrediction = (marketId, outcome, amount) => {
  trackEvent('prediction_made', {
    market_id: marketId,
    outcome,
    amount,
  });
};

// Track errors
export const trackError = (error, context = {}) => {
  console.error('[Error]', error, context);
  
  if (SENTRY_DSN) {
    // Sentry.captureException(error, { extra: context });
  }
  
  trackEvent('error_occurred', {
    error_message: error.message || String(error),
    ...context,
  });
};

// Track transaction outcomes
export const trackTransaction = (type, status, txHash, amount) => {
  trackEvent('transaction', {
    type,
    status,
    tx_hash: txHash?.slice(0, 20),
    amount,
  });
};

// User timing for performance
export const trackTiming = (category, variable, timeMs) => {
  if (!ANALYTICS_ID) return;
  
  console.log('[Analytics] Timing:', category, variable, timeMs + 'ms');
  // Implementation: gtag('event', 'timing_complete', { name: variable, value: timeMs, event_category: category });
};

// Session tracking
let sessionStartTime = Date.now();

export const getSessionDuration = () => {
  return Math.floor((Date.now() - sessionStartTime) / 1000);
};

export const trackSessionEnd = () => {
  trackEvent('session_ended', {
    duration_seconds: getSessionDuration(),
  });
};

// Export default object
export default {
  initAnalytics,
  trackPageView,
  trackEvent,
  trackWalletConnect,
  trackGamePlay,
  trackBetPlaced,
  trackPrediction,
  trackError,
  trackTransaction,
  trackTiming,
  getSessionDuration,
  trackSessionEnd,
};

const GA_ID = process.env.REACT_APP_ANALYTICS_ID;

// Initialize Google Analytics
export const initGA = () => {
  if (!GA_ID) {
    console.log('[GA] No Analytics ID configured, skipping initialization');
    return;
  }

  // Load gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    send_page_view: false, // We'll send manually
  });

  console.log('[GA] Initialized successfully');
};

// Track page views
export const trackPageView = (pageName, pageLocation) => {
  if (!GA_ID || !window.gtag) return;

  window.gtag('event', 'page_view', {
    page_title: pageName,
    page_location: pageLocation || window.location.href,
  });
};

// Track custom events
export const trackEvent = (eventName, params = {}) => {
  if (!GA_ID || !window.gtag) return;

  window.gtag('event', eventName, params);
};

// Track wallet connection
export const trackWalletConnect = (address, network) => {
  trackEvent('wallet_connected', {
    wallet_address: address?.slice(0, 10),
    network_name: network,
  });
};

// Track game plays
export const trackGamePlay = (gameType, betAmount, outcome) => {
  trackEvent('game_played', {
    game_type: gameType,
    bet_amount: betAmount,
    outcome: outcome,
    currency: 'TZS',
  });
};

// Track bets placed
export const trackBetPlaced = (betType, amount, odds) => {
  trackEvent('bet_placed', {
    bet_type: betType,
    bet_amount: amount,
    odds: odds,
    currency: 'TZS',
  });
};

// Track predictions
export const trackPrediction = (marketId, outcome, amount) => {
  trackEvent('prediction_made', {
    market_id: marketId,
    outcome_index: outcome,
    amount: amount,
    currency: 'TZS',
  });
};

// Track transactions
export const trackTransaction = (type, status, amount) => {
  trackEvent('transaction', {
    transaction_type: type,
    transaction_status: status,
    value: amount,
    currency: 'TZS',
  });
};

// Track errors (for analytics, not detailed like Sentry)
export const trackError = (errorType, errorMessage) => {
  trackEvent('error_occurred', {
    error_type: errorType,
    error_message: errorMessage?.slice(0, 100),
  });
};

// Track user timing (performance)
export const trackTiming = (category, variable, timeMs) => {
  if (!GA_ID || !window.gtag) return;

  window.gtag('event', 'timing_complete', {
    name: variable,
    value: Math.round(timeMs),
    event_category: category,
  });
};

// Set user properties
export const setUserProperties = (properties) => {
  if (!GA_ID || !window.gtag) return;

  window.gtag('set', 'user_properties', properties);
};

export default {
  initGA,
  trackPageView,
  trackEvent,
  trackWalletConnect,
  trackGamePlay,
  trackBetPlaced,
  trackPrediction,
  trackTransaction,
  trackError,
  trackTiming,
  setUserProperties,
};

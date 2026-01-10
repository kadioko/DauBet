import * as Sentry from '@sentry/react';

const SENTRY_DSN = process.env.REACT_APP_SENTRY_DSN;

export const initSentry = () => {
  if (!SENTRY_DSN) {
    console.log('[Sentry] No DSN configured, skipping initialization');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV,
    
    // Performance monitoring
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    
    // Session replay (optional)
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Filter out common non-errors
    ignoreErrors: [
      'ResizeObserver loop limit exceeded',
      'Non-Error promise rejection captured',
      /MetaMask/i,
      /User rejected/i,
      /user rejected transaction/i,
    ],

    // Add extra context
    beforeSend(event, hint) {
      // Don't send user-rejected transaction errors
      const error = hint.originalException;
      if (error && error.code === 4001) {
        return null;
      }
      return event;
    },
  });

  console.log('[Sentry] Initialized successfully');
};

// Capture custom errors with context
export const captureError = (error, context = {}) => {
  if (!SENTRY_DSN) {
    console.error('[Sentry] Error (not sent - no DSN):', error, context);
    return;
  }

  Sentry.withScope((scope) => {
    Object.entries(context).forEach(([key, value]) => {
      scope.setExtra(key, value);
    });
    Sentry.captureException(error);
  });
};

// Set user context when wallet connects
export const setUserContext = (address, network) => {
  if (!SENTRY_DSN) return;

  Sentry.setUser({
    id: address,
    username: `${address.slice(0, 6)}...${address.slice(-4)}`,
  });
  
  Sentry.setTag('network', network);
};

// Clear user context on disconnect
export const clearUserContext = () => {
  if (!SENTRY_DSN) return;
  Sentry.setUser(null);
};

// Track transactions
export const trackTransaction = (name, data = {}) => {
  if (!SENTRY_DSN) return;

  const transaction = Sentry.startTransaction({
    name,
    op: 'transaction',
  });

  Object.entries(data).forEach(([key, value]) => {
    transaction.setData(key, value);
  });

  return transaction;
};

// Add breadcrumb for debugging
export const addBreadcrumb = (message, category = 'action', data = {}) => {
  if (!SENTRY_DSN) return;

  Sentry.addBreadcrumb({
    message,
    category,
    data,
    level: 'info',
  });
};

export default {
  initSentry,
  captureError,
  setUserContext,
  clearUserContext,
  trackTransaction,
  addBreadcrumb,
};

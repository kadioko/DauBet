// Error handling utility for user-friendly error messages

export const ErrorCodes = {
  USER_REJECTED: 4001,
  INTERNAL_ERROR: -32603,
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  UNPREDICTABLE_GAS: 'UNPREDICTABLE_GAS_LIMIT',
};

export const parseContractError = (error, t) => {
  // User rejected transaction
  if (error.code === ErrorCodes.USER_REJECTED) {
    return {
      title: t?.('errorTitles.rejected') || 'Transaction Rejected',
      message: t?.('errorMessages.userRejected') || 'You rejected the transaction in your wallet.',
      type: 'warning'
    };
  }

  // Internal JSON-RPC error
  if (error.code === ErrorCodes.INTERNAL_ERROR) {
    const reason = extractRevertReason(error);
    return {
      title: t?.('errorTitles.failed') || 'Transaction Failed',
      message: reason || t?.('errorMessages.internalError') || 'The transaction failed. Please try again.',
      type: 'error'
    };
  }

  // Insufficient funds
  if (error.message?.toLowerCase().includes('insufficient funds') || 
      error.code === ErrorCodes.INSUFFICIENT_FUNDS) {
    return {
      title: t?.('errorTitles.insufficientFunds') || 'Insufficient Funds',
      message: t?.('errorMessages.insufficientFunds') || 'You do not have enough tokens to complete this transaction.',
      type: 'error'
    };
  }

  // Gas estimation failed
  if (error.code === ErrorCodes.UNPREDICTABLE_GAS) {
    return {
      title: t?.('errorTitles.gasFailed') || 'Transaction Will Fail',
      message: t?.('errorMessages.gasFailed') || 'This transaction is likely to fail. Please check your inputs.',
      type: 'error'
    };
  }

  // Contract-specific errors
  const contractError = parseCustomError(error);
  if (contractError) {
    return contractError;
  }

  // Generic error
  return {
    title: t?.('errorTitles.error') || 'Error',
    message: error.message || t?.('errorMessages.generic') || 'An unexpected error occurred.',
    type: 'error'
  };
};

const extractRevertReason = (error) => {
  // Try to extract revert reason from error
  if (error.reason) return error.reason;
  if (error.data?.message) return error.data.message;
  
  const match = error.message?.match(/reason="([^"]+)"/);
  if (match) return match[1];
  
  const execMatch = error.message?.match(/execution reverted: ([^"]+)/);
  if (execMatch) return execMatch[1];
  
  return null;
};

const parseCustomError = (error) => {
  const errorName = error.errorName || error.data?.errorName;
  
  const customErrors = {
    'InvalidGuess': { title: 'Invalid Guess', message: 'Please select a valid guess.' },
    'BetTooLow': { title: 'Bet Too Low', message: 'Your bet amount is below the minimum.' },
    'BetTooHigh': { title: 'Bet Too High', message: 'Your bet amount exceeds the maximum.' },
    'InsufficientBalance': { title: 'Insufficient Balance', message: 'The contract does not have enough funds to pay out.' },
    'GameNotActive': { title: 'Game Not Active', message: 'This game is not currently active.' },
    'MarketClosed': { title: 'Market Closed', message: 'This prediction market has closed.' },
    'AlreadyResolved': { title: 'Already Resolved', message: 'This market has already been resolved.' },
    'InvalidOutcome': { title: 'Invalid Outcome', message: 'Please select a valid outcome.' },
    'ZeroAmount': { title: 'Invalid Amount', message: 'Amount must be greater than zero.' },
  };

  if (errorName && customErrors[errorName]) {
    return { ...customErrors[errorName], type: 'error' };
  }

  return null;
};

export const formatTransactionError = (error, context = '') => {
  const parsed = parseContractError(error);
  if (context) {
    parsed.context = context;
  }
  return parsed;
};

export default {
  parseContractError,
  formatTransactionError,
  ErrorCodes
};

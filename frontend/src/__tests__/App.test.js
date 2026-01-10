import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageProvider } from '../contexts/LanguageContext';

// Mock component wrapper
const TestWrapper = ({ children }) => (
  <LanguageProvider>
    {children}
  </LanguageProvider>
);

// Mock window.ethereum
const mockEthereum = {
  request: jest.fn(),
  on: jest.fn(),
  removeListener: jest.fn(),
};

beforeEach(() => {
  window.ethereum = mockEthereum;
  jest.clearAllMocks();
});

describe('Wallet Connection', () => {
  test('shows connect wallet button when not connected', () => {
    // Import App dynamically to test initial state
    const App = require('../App').default;
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
    
    expect(screen.getByText(/connect wallet/i)).toBeInTheDocument();
  });

  test('handles wallet connection request', async () => {
    mockEthereum.request.mockResolvedValueOnce(['0x1234567890abcdef1234567890abcdef12345678']);
    
    const App = require('../App').default;
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
    
    const connectButton = screen.getByText(/connect wallet/i);
    fireEvent.click(connectButton);
    
    await waitFor(() => {
      expect(mockEthereum.request).toHaveBeenCalledWith({ method: 'eth_requestAccounts' });
    });
  });

  test('shows alert when no wallet is detected', () => {
    delete window.ethereum;
    const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});
    
    const App = require('../App').default;
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
    
    const connectButton = screen.getByText(/connect wallet/i);
    fireEvent.click(connectButton);
    
    expect(alertMock).toHaveBeenCalled();
    alertMock.mockRestore();
    window.ethereum = mockEthereum;
  });
});

describe('Language Context', () => {
  test('provides translation function', () => {
    const TestComponent = () => {
      const { useLanguage } = require('../contexts/LanguageContext');
      const { t } = useLanguage();
      return <div>{t('title')}</div>;
    };
    
    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );
    
    // Should render without errors
    expect(document.body).toBeInTheDocument();
  });
});

describe('Error Handler', () => {
  test('parses user rejected error correctly', () => {
    const { parseContractError } = require('../utils/errorHandler');
    
    const error = { code: 4001 };
    const result = parseContractError(error);
    
    expect(result.type).toBe('warning');
    expect(result.title).toContain('Rejected');
  });

  test('parses insufficient funds error correctly', () => {
    const { parseContractError } = require('../utils/errorHandler');
    
    const error = { message: 'insufficient funds for gas' };
    const result = parseContractError(error);
    
    expect(result.type).toBe('error');
    expect(result.title).toContain('Insufficient');
  });

  test('returns generic error for unknown errors', () => {
    const { parseContractError } = require('../utils/errorHandler');
    
    const error = { message: 'Unknown error occurred' };
    const result = parseContractError(error);
    
    expect(result.type).toBe('error');
    expect(result.message).toBe('Unknown error occurred');
  });
});

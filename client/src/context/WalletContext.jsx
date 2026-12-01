import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchWallet } from '../api/wallet';
import { useAuth } from './AuthContext';

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshWallet = useCallback(async () => {
    if (!isAuthenticated) {
      setBalance(0);
      setHistory([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await fetchWallet();
      setBalance(Math.max(0, Number(data.balance) || 0));
      setHistory(Array.isArray(data.history) ? data.history : []);
    } catch (err) {
      setError(err.message || 'Failed to load wallet.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  const applyBalanceUpdate = useCallback((nextBalance) => {
    setBalance(Math.max(0, Number(nextBalance) || 0));
  }, []);

  return (
    <WalletContext.Provider
      value={{
        balance,
        history,
        loading,
        error,
        refreshWallet,
        applyBalanceUpdate,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}
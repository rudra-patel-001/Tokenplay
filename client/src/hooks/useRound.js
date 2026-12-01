import { useCallback, useEffect, useState } from 'react';
import { fetchCurrentRound, fetchRecentRounds } from '../api/games';
import { useCountdown } from './useCountdown';
import { useSocket } from './useSocket';

export function useRound(onRoundSettled) {
  const [round, setRound] = useState(null);
  const [recentRounds, setRecentRounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { subscribe, connected, reconnecting } = useSocket();

  const loadRound = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const current = await fetchCurrentRound();
      setRound(current);
      setRecentRounds(fetchRecentRounds());
    } catch (err) {
      setError(err.message || 'Could not sync round timer.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRound();
  }, [loadRound]);

  useEffect(() => {
    const unsubResult = subscribe('round:result', (payload) => {
      setRecentRounds((prev) => [
        {
          roundId: payload.roundId,
          result: payload.result,
          parity: payload.result >= 5 ? 'Big' : 'Small',
          endsAt: new Date().toISOString(),
        },
        ...prev.slice(0, 9),
      ]);
      if (onRoundSettled) {
        onRoundSettled(payload);
      }
    });

    const unsubNew = subscribe('round:new', (nextRound) => {
      setRound(nextRound);
    });

    return () => {
      unsubResult();
      unsubNew();
    };
  }, [subscribe, onRoundSettled]);

  const { secondsLeft, formatted } = useCountdown(round?.endsAt);
  const isLocked = secondsLeft <= 5 || round?.status !== 'open';

  return {
    round,
    secondsLeft,
    formattedTime: formatted,
    isLocked,
    recentRounds,
    loading,
    error,
    reload: loadRound,
    connected,
    reconnecting,
  };
}
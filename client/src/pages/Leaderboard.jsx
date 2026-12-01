import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { fetchLeaderboard } from '../api/leaderboard';
import EmptyState from '../components/EmptyState';
import LeaderboardList from '../components/Leaderboard';
import Skeleton from '../components/Skeleton';

export default function Leaderboard() {
  const [period, setPeriod] = useState('daily');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBoard = async (selectedPeriod) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchLeaderboard(selectedPeriod);
      setRows(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoard(period);
  }, [period]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-brand-accent" />
            <span>Leaderboard</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Top 10 virtual token holders
          </p>
        </div>

        <div role="tablist" className="inline-flex rounded-xl p-1 bg-slate-200/80 dark:bg-surface-darkCard">
          {['daily', 'weekly'].map((tab) => (
            <button
              key={tab}
              role="tab"
              type="button"
              aria-selected={period === tab}
              onClick={() => setPeriod(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                period === tab
                  ? 'bg-brand-primary text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="glass-card p-6 text-center space-y-3">
          <p className="text-sm text-rose-400">{error}</p>
          <button
            type="button"
            onClick={() => loadBoard(period)}
            className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : rows.length === 0 ? (
        <EmptyState title="No rankings yet" message="Play games to climb the board." />
      ) : (
        <div className="glass-card p-3">
          <LeaderboardList rows={rows} />
        </div>
      )}
    </div>
  );
}
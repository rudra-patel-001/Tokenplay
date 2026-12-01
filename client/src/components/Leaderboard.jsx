import { Crown, Medal } from 'lucide-react';
import { formatTokens } from '../utils/formatTokens';

export default function Leaderboard({ rows = [], compact = false }) {
  const visible = compact ? rows.slice(0, 5) : rows;

  return (
    <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
      {visible.map((row) => {
        const isTop3 = row.rank <= 3;
        const rankColors = {
          1: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          2: 'bg-slate-400/20 text-slate-300 border-slate-400/40',
          3: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
        };

        return (
          <div
            key={`${row.rank}-${row.maskedId}`}
            className={`flex items-center justify-between py-3 px-3 rounded-xl transition-colors ${
              row.isCurrentUser
                ? 'bg-brand-primary/15 border border-brand-primary/30'
                : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold ${
                  isTop3
                    ? rankColors[row.rank]
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                }`}
              >
                {row.rank === 1 ? <Crown className="w-3.5 h-3.5" /> : row.rank}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{row.maskedId}</span>
                  {row.isCurrentUser && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-brand-primary text-white">
                      You
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-sm font-bold tabular-nums text-amber-600 dark:text-amber-300">
              {isTop3 && <Medal className="w-4 h-4 opacity-80" />}
              <span>{formatTokens(row.score)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
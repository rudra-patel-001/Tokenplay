import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Gift, RefreshCw } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import BalanceBadge from '../components/BalanceBadge';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import { formatRelativeTime, formatTokens } from '../utils/formatTokens';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'won', label: 'Won' },
  { key: 'spent', label: 'Spent' },
  { key: 'bonus', label: 'Bonus' },
];

const PAGE_SIZE = 10;

export default function Wallet() {
  const { history, loading, error, refreshWallet } = useWallet();
  const location = useLocation();
  const action = new URLSearchParams(location.search).get('action');
  const [filter, setFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = history.filter((item) =>
    filter === 'all' ? true : item.type === filter
  );
  const shown = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
      <section className="glass-card p-5 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-bold">Token Wallet</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Free virtual play ledger. Tokens cannot be purchased or redeemed.
          </p>
          <div className="pt-1">
            <BalanceBadge />
          </div>
        </div>

        <button
          type="button"
          onClick={refreshWallet}
          aria-label="Refresh token ledger"
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-primary"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </section>

      {action && (
        <section className="glass-card p-5 border border-brand-primary/20">
          <p className="text-base font-bold">
            {action === 'deposit' ? 'Earn Free Virtual Tokens' : 'Virtual Tokens Have No Cash Value'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {action === 'deposit'
              ? 'Tokens are free. Claim the daily bonus, invite friends, or earn rewards by playing skill games.'
              : 'Tokens cannot be withdrawn, redeemed, or exchanged for real money.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/lobby#daily-bonus"
              className="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-semibold"
            >
              Claim Daily Bonus
            </Link>
            <Link
              to="/referral"
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Invite Friends
            </Link>
            <Link
              to="/lobby"
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Play Games
            </Link>
          </div>
        </section>
      )}

      <div role="tablist" aria-label="Filter token history" className="grid grid-cols-4 gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            role="tab"
            type="button"
            aria-selected={filter === f.key}
            onClick={() => {
              setFilter(f.key);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`py-2 rounded-xl text-xs font-semibold border transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary ${
              filter === f.key
                ? 'bg-brand-primary border-brand-primary text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-surface-darkCard text-slate-600 dark:text-slate-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : error ? (
        <div className="glass-card p-6 text-center space-y-3">
          <p className="text-sm text-rose-400">{error}</p>
          <button
            type="button"
            onClick={refreshWallet}
            className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          title="No ledger entries found"
          message="Play a skill game or claim your daily free bonus to see activity here."
        />
      ) : (
        <div className="glass-card divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {shown.map((tx) => {
            const isPositive = tx.amount > 0;
            const Icon =
              tx.type === 'bonus'
                ? Gift
                : isPositive
                ? ArrowDownLeft
                : ArrowUpRight;

            return (
              <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      tx.type === 'bonus'
                        ? 'bg-brand-primary/15 text-brand-primary'
                        : isPositive
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {tx.note}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                      {tx.type} • {formatRelativeTime(tx.createdAt)}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-sm font-bold tabular-nums ${
                    isPositive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isPositive ? `+${formatTokens(tx.amount)}` : formatTokens(tx.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {visibleCount < filtered.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          Load More ({filtered.length - visibleCount} remaining)
        </button>
      )}
    </div>
  );
}
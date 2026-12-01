import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { formatTokens } from '../utils/formatTokens';

const INITIAL_WINNERS = [
  { id: 'w1', maskedId: 'U***482', game: 'CoinFlip', payout: 200 },
  { id: 'w2', maskedId: 'A***910', game: 'NumberPredict', payout: 400 },
  { id: 'w3', maskedId: 'K***317', game: 'SpinWheel', payout: 250 },
  { id: 'w4', maskedId: 'M***605', game: 'HigherLower', payout: 180 },
];

export default function WinnersTicker() {
  const [winners, setWinners] = useState(INITIAL_WINNERS);
  const { subscribe } = useSocket();

  useEffect(() => {
    return subscribe('winner:update', (entry) => {
      setWinners((prev) => [entry, ...prev.slice(0, 7)]);
    });
  }, [subscribe]);

  const items = [...winners, ...winners];

  return (
    <div
      aria-label="Recent token winners"
      className="glass-card px-3 py-2.5 overflow-hidden flex items-center gap-3"
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-accent shrink-0">
        <Sparkles className="w-4 h-4" />
        <span>LIVE WINS</span>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <div className="flex w-max gap-6 animate-ticker pause-on-hover">
          {items.map((item, idx) => (
            <span
              key={`${item.id}-${idx}`}
              className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap"
            >
              <strong className="text-slate-900 dark:text-white">{item.maskedId}</strong> won{' '}
              <strong className="text-emerald-500 dark:text-emerald-400">
                +{formatTokens(item.payout)} tokens
              </strong>{' '}
              in {item.game}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
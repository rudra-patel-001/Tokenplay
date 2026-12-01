import { useEffect, useRef, useState } from 'react';
import { Coins } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { formatTokens } from '../utils/formatTokens';

export default function BalanceBadge({ compact = false }) {
  const { balance } = useWallet();
  const [displayValue, setDisplayValue] = useState(balance);
  const [deltaFlash, setDeltaFlash] = useState(null);
  const prevRef = useRef(balance);

  useEffect(() => {
    const start = prevRef.current;
    const end = balance;
    if (start === end) {
      setDisplayValue(end);
      return;
    }

    setDeltaFlash(end > start ? 'up' : 'down');
    const flashTimer = setTimeout(() => setDeltaFlash(null), 700);

    const duration = 350;
    const startTime = performance.now();
    let frameId;

    const animate = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const current = Math.round(start + (end - start) * progress);
      setDisplayValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        prevRef.current = end;
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(flashTimer);
    };
  }, [balance]);

  return (
    <div
      aria-live="polite"
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold transition-colors ${
        deltaFlash === 'up'
          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
          : deltaFlash === 'down'
          ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
          : 'border-brand-accent/30 bg-brand-accent/10 text-amber-600 dark:text-amber-300'
      }`}
    >
      <Coins className="w-4 h-4 text-brand-accent shrink-0" />
      <span className="tabular-nums text-sm">
        {formatTokens(displayValue)}
        {!compact && <span className="ml-1 text-xs font-normal opacity-80">tokens</span>}
      </span>
    </div>
  );
}
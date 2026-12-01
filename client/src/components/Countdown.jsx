import { Clock } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';

export default function Countdown({ targetIso, readyLabel = 'Ready now', prefix = '' }) {
  const { formatted, isExpired } = useCountdown(targetIso);

  if (!targetIso || isExpired) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 dark:text-emerald-400">
        <Clock className="w-3.5 h-3.5" />
        {readyLabel}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-600 dark:text-amber-300">
      <Clock className="w-3.5 h-3.5" />
      {prefix}
      {formatted}
    </span>
  );
}
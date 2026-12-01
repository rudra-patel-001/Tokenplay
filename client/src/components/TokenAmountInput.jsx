import { formatTokens } from '../utils/formatTokens';

const CHIPS = [10, 50, 100, 500, 'MAX'];

export default function TokenAmountInput({
  value,
  onChange,
  balance,
  disabled = false,
  error = '',
}) {
  const handleChip = (chip) => {
    if (disabled) return;
    if (chip === 'MAX') {
      onChange(String(Math.max(0, balance)));
    } else {
      onChange(String(Math.min(chip, Math.max(0, balance))));
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor="token-stake-input"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          Play Amount (Tokens)
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Available: <strong className="text-slate-800 dark:text-slate-200">{formatTokens(balance)}</strong>
        </span>
      </div>

      <input
        id="token-stake-input"
        type="number"
        inputMode="numeric"
        min={1}
        max={balance}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter token amount"
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-surface-darkElevated text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-50"
      />

      <div className="grid grid-cols-5 gap-1.5">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={disabled || balance <= 0}
            onClick={() => handleChip(chip)}
            className="py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-surface-darkElevated hover:border-brand-primary hover:text-brand-primary dark:hover:text-violet-300 transition-colors disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {chip === 'MAX' ? 'MAX' : `+${chip}`}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-500">
          {error}
        </p>
      )}
    </div>
  );
}
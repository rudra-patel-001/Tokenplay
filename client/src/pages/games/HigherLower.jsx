import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, Flame } from 'lucide-react';
import { placeGameBet } from '../../api/games';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import BalanceBadge from '../../components/BalanceBadge';
import Modal from '../../components/Modal';
import TokenAmountInput from '../../components/TokenAmountInput';
import { useToast } from '../../components/Toast';
import { formatTokens } from '../../utils/formatTokens';
import { validateBetAmount } from '../../utils/validators';

function formatCardLabel(val) {
  const labels = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  return labels[val] || String(val);
}

export default function HigherLower() {
  const { balance, applyBalanceUpdate, refreshWallet } = useWallet();
  const { playSound } = useAuth();
  const toast = useToast();

  const [currentCard, setCurrentCard] = useState(7);
  const [streak, setStreak] = useState(0);
  const [amount, setAmount] = useState('50');
  const [pendingDirection, setPendingDirection] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const playTurn = async (direction) => {
    setPendingDirection(null);
    const numericStake = Number(amount);
    const validation = validateBetAmount(numericStake, balance);
    if (validation) {
      setErrorMsg(validation);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await placeGameBet('higher-lower', {
        choice: direction,
        amount: numericStake,
      });
      applyBalanceUpdate(res.newBalance);
      setCurrentCard(res.result.nextCard);
      setStreak(res.result.streak);
      setHistory((prev) => [
        {
          id: Date.now(),
          from: res.result.previousCard,
          to: res.result.nextCard,
          won: res.won,
          payout: res.payout,
        },
        ...prev.slice(0, 9),
      ]);
      playSound(res.won ? 'win' : 'lose');
      if (res.won) {
        toast.success(
          `Next card ${formatCardLabel(res.result.nextCard)}! +${formatTokens(res.payout)} tokens`
        );
      } else {
        toast.info(`Next card was ${formatCardLabel(res.result.nextCard)}. Streak reset.`);
      }
      refreshWallet();
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const requestDirection = (direction) => {
    if (submitting) return;
    const numericStake = Number(amount);
    const validation = validateBetAmount(numericStake, balance);
    if (validation) {
      setErrorMsg(validation);
      return;
    }
    if (numericStake > balance * 0.5) {
      setPendingDirection(direction);
      return;
    }
    playTurn(direction);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-5 space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/lobby"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lobby</span>
        </Link>
        <BalanceBadge />
      </div>

      <div className="glass-card p-5 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Higher or Lower</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              A (1) is lowest, K (13) is highest. Streaks boost payouts!
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Flame className="w-3.5 h-3.5" /> Streak: {streak}
          </span>
        </div>

        <div className="flex justify-center py-2">
          <div className="w-28 h-40 rounded-2xl bg-gradient-to-br from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 border-2 border-brand-primary/50 shadow-glow flex flex-col items-center justify-center">
            <span className="text-xs uppercase tracking-widest text-slate-400">Card</span>
            <span className="text-5xl font-black text-slate-900 dark:text-white mt-1">
              {formatCardLabel(currentCard)}
            </span>
          </div>
        </div>

        <TokenAmountInput
          value={amount}
          onChange={setAmount}
          balance={balance}
          disabled={submitting}
          error={errorMsg}
        />

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={submitting || balance <= 0}
            onClick={() => requestDirection('lower')}
            className="py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-rose-400"
          >
            <ArrowDown className="w-4 h-4" />
            <span>Lower</span>
          </button>
          <button
            type="button"
            disabled={submitting || balance <= 0}
            onClick={() => requestDirection('higher')}
            className="py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Higher</span>
          </button>
        </div>
      </div>

      <section className="glass-card p-4 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Last 10 Draws
        </h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Make your first Higher or Lower call above.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <span
                key={h.id}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  h.won
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                }`}
              >
                {formatCardLabel(h.from)} → {formatCardLabel(h.to)} ({h.won ? `+${h.payout}` : 'Miss'})
              </span>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(pendingDirection)}
        title="Confirm Large Play Amount"
        description={`Play ${formatTokens(amount)} tokens (>50% of your balance) on "${pendingDirection}"?`}
        confirmLabel="Confirm Call"
        onConfirm={() => playTurn(pendingDirection)}
        onClose={() => setPendingDirection(null)}
      />
    </div>
  );
}
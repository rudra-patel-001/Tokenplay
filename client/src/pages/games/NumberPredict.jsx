import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, Radio } from 'lucide-react';
import { placeGameBet } from '../../api/games';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useRound } from '../../hooks/useRound';
import BalanceBadge from '../../components/BalanceBadge';
import Modal from '../../components/Modal';
import Skeleton from '../../components/Skeleton';
import TokenAmountInput from '../../components/TokenAmountInput';
import { useToast } from '../../components/Toast';
import { formatTokens } from '../../utils/formatTokens';
import { validateBetAmount } from '../../utils/validators';

export default function NumberPredict() {
  const { balance, applyBalanceUpdate, refreshWallet } = useWallet();
  const { playSound } = useAuth();
  const toast = useToast();

  const [choice, setChoice] = useState('Big');
  const [amount, setAmount] = useState('50');
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTickets, setActiveTickets] = useState([]);

  const handleRoundSettled = useCallback(
    (payload) => {
      refreshWallet();
      setActiveTickets((prev) => {
        const matched = prev.filter((t) => t.roundId === payload.roundId);
        if (matched.length > 0) {
          const parity = payload.result >= 5 ? 'Big' : 'Small';
          const anyWon = matched.some(
            (m) => m.choice === String(payload.result) || m.choice === parity
          );
          playSound(anyWon ? 'win' : 'lose');
          toast.info(`Round ${payload.roundId} result: #${payload.result} (${parity})`);
        }
        return prev.filter((t) => t.roundId !== payload.roundId);
      });
    },
    [refreshWallet, playSound, toast]
  );

  const {
    round,
    secondsLeft,
    formattedTime,
    isLocked,
    recentRounds,
    loading,
    error,
    reload,
    reconnecting,
  } = useRound(handleRoundSettled);

  const submitEntry = async () => {
    setConfirmOpen(false);
    if (!round || isLocked) {
      setErrorMsg('Entries are locked for the closing seconds of this round.');
      return;
    }

    const numericStake = Number(amount);
    const validation = validateBetAmount(numericStake, balance);
    if (validation) {
      setErrorMsg(validation);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await placeGameBet('number-predict', {
        choice,
        amount: numericStake,
        roundId: round.roundId,
      });
      applyBalanceUpdate(res.newBalance);
      setActiveTickets((prev) => [
        { id: Date.now(), roundId: round.roundId, choice, stake: numericStake },
        ...prev,
      ]);
      playSound('click');
      toast.success(`Entry locked for ${round.roundId} on "${choice}"!`);
      refreshWallet();
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterClick = () => {
    if (submitting || isLocked) return;
    const numericStake = Number(amount);
    const validation = validateBetAmount(numericStake, balance);
    if (validation) {
      setErrorMsg(validation);
      return;
    }
    if (numericStake > balance * 0.5) {
      setConfirmOpen(true);
      return;
    }
    submitEntry();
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

      {reconnecting && (
        <div role="status" className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-xs font-semibold text-amber-300 text-center">
          Live feed reconnecting...
        </div>
      )}

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : error ? (
        <div className="glass-card p-6 text-center space-y-3">
          <p className="text-sm text-rose-400">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
          >
            Retry Sync
          </button>
        </div>
      ) : (
        <div className="glass-card p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <Radio className="w-3.5 h-3.5" /> Round {round?.roundId}
              </span>
              <h1 className="text-lg font-bold mt-0.5">NumberPredict</h1>
            </div>

            <div className="text-right">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                {isLocked ? 'Locked' : 'Time Left'}
              </span>
              <span
                className={`text-2xl font-mono font-extrabold tabular-nums ${
                  secondsLeft <= 5 ? 'text-rose-400' : 'text-brand-accent'
                }`}
              >
                {formattedTime}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Big (5–9) or Small (0–4) — 2x Payout
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {['Small', 'Big'].map((group) => (
                <button
                  key={group}
                  type="button"
                  disabled={isLocked || submitting}
                  onClick={() => setChoice(group)}
                  className={`py-3 rounded-xl text-sm font-bold border transition-all disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                    choice === group
                      ? 'border-brand-primary bg-brand-primary text-white shadow-glow'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-surface-darkElevated'
                  }`}
                >
                  {group} ({group === 'Small' ? '0–4' : '5–9'})
                </button>
              ))}
            </div>

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 pt-1">
              Or Exact Digit — 8x Payout
            </p>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const str = String(num);
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={isLocked || submitting}
                    onClick={() => setChoice(str)}
                    className={`py-2.5 rounded-xl text-sm font-bold border transition-all disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                      choice === str
                        ? 'border-brand-accent bg-brand-accent text-slate-950'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-surface-darkElevated'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          <TokenAmountInput
            value={amount}
            onChange={setAmount}
            balance={balance}
            disabled={isLocked || submitting}
            error={errorMsg}
          />

          <button
            type="button"
            disabled={isLocked || submitting || balance <= 0}
            onClick={handleEnterClick}
            className="w-full py-3.5 rounded-xl bg-brand-primary hover:bg-brand-primaryHover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {isLocked ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Round Locked (Next round in {secondsLeft}s)</span>
              </>
            ) : submitting ? (
              <span>Submitting Entry...</span>
            ) : (
              <span>Enter Round on &ldquo;{choice}&rdquo;</span>
            )}
          </button>

          {activeTickets.length > 0 && (
            <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 text-xs space-y-1">
              <p className="font-bold text-brand-primary dark:text-violet-300">
                Active Entries This Round:
              </p>
              {activeTickets.map((t) => (
                <p key={t.id}>
                  {t.roundId}: <strong>{t.choice}</strong> ({formatTokens(t.stake)} tokens)
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <section className="glass-card p-4 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Previous Rounds (Last 10)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {recentRounds.slice(0, 10).map((item) => (
            <div
              key={item.roundId}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-center"
            >
              <span className="text-[10px] text-slate-400 block">{item.roundId}</span>
              <span className="text-base font-extrabold text-brand-accent">#{item.result}</span>
              <span className="text-[11px] font-semibold block text-slate-300">{item.parity}</span>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={confirmOpen}
        title="Confirm Large Round Entry"
        description={`Play ${formatTokens(amount)} tokens (>50% of your balance) on "${choice}"?`}
        confirmLabel="Confirm Entry"
        onConfirm={submitEntry}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Coins } from 'lucide-react';
import { placeGameBet } from '../../api/games';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import BalanceBadge from '../../components/BalanceBadge';
import Modal from '../../components/Modal';
import TokenAmountInput from '../../components/TokenAmountInput';
import { useToast } from '../../components/Toast';
import { formatTokens } from '../../utils/formatTokens';
import { validateBetAmount } from '../../utils/validators';

export default function CoinFlip() {
  const { balance, applyBalanceUpdate, refreshWallet } = useWallet();
  const { playSound } = useAuth();
  const toast = useToast();

  const [choice, setChoice] = useState('heads');
  const [amount, setAmount] = useState('50');
  const [flipping, setFlipping] = useState(false);
  const [lastOutcome, setLastOutcome] = useState(null);
  const [history, setHistory] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const executeFlip = async () => {
    setConfirmOpen(false);
    const numericStake = Number(amount);
    const validation = validateBetAmount(numericStake, balance);
    if (validation) {
      setErrorMsg(validation);
      return;
    }

    setErrorMsg('');
    setFlipping(true);
    try {
      const res = await placeGameBet('coin-flip', {
        choice,
        amount: numericStake,
      });
      applyBalanceUpdate(res.newBalance);
      setLastOutcome(res);
      setHistory((prev) => [
        {
          id: Date.now(),
          choice,
          result: res.result,
          won: res.won,
          payout: res.payout,
        },
        ...prev.slice(0, 9),
      ]);
      playSound(res.won ? 'win' : 'lose');
      if (res.won) {
        toast.success(`It landed on ${res.result.toUpperCase()}! +${formatTokens(res.payout)} tokens`);
      }
      refreshWallet();
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setFlipping(false);
    }
  };

  const handlePlayClick = () => {
    if (flipping) return;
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
    executeFlip();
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
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold">CoinFlip</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pick a side. Correct calls return 2x your play tokens.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center py-4">
          <div
            className={`w-28 h-28 rounded-full bg-gradient-to-br from-brand-accent via-amber-400 to-orange-500 border-4 border-amber-200/60 shadow-amberGlow flex flex-col items-center justify-center text-slate-950 font-extrabold uppercase tracking-wider ${
              flipping ? 'animate-coinSpin' : ''
            }`}
          >
            <Coins className="w-7 h-7 mb-1" />
            <span className="text-sm">
              {flipping ? 'FLIPPING' : lastOutcome ? lastOutcome.result : choice}
            </span>
          </div>

          {lastOutcome && !flipping && (
            <p
              aria-live="polite"
              className={`mt-3 text-sm font-bold ${
                lastOutcome.won ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {lastOutcome.won
                ? `Won +${formatTokens(lastOutcome.payout)} tokens!`
                : `Landed on ${lastOutcome.result}. Better luck next flip!`}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {['heads', 'tails'].map((side) => (
            <button
              key={side}
              type="button"
              disabled={flipping}
              onClick={() => setChoice(side)}
              className={`py-3 rounded-xl font-bold text-sm uppercase tracking-wide border transition-all focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                choice === side
                  ? 'border-brand-primary bg-brand-primary text-white shadow-glow'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-100/60 dark:bg-surface-darkElevated text-slate-700 dark:text-slate-300'
              }`}
            >
              {side}
            </button>
          ))}
        </div>

        <TokenAmountInput
          value={amount}
          onChange={setAmount}
          balance={balance}
          disabled={flipping}
          error={errorMsg}
        />

        <button
          type="button"
          disabled={flipping || balance <= 0}
          onClick={handlePlayClick}
          className="w-full py-3.5 rounded-xl bg-brand-primary hover:bg-brand-primaryHover text-white font-bold text-sm transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-primary"
        >
          {flipping ? 'Flipping Coin...' : `Flip (${formatTokens(amount || 0)} tokens)`}
        </button>
      </div>

      <section className="glass-card p-4 space-y-2.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Last 10 Flips
        </h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">No flips in this session yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <span
                key={item.id}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase ${
                  item.won
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                }`}
              >
                {item.result} ({item.won ? `+${item.payout}` : 'Loss'})
              </span>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={confirmOpen}
        title="Confirm Large Play Amount"
        description={`You are about to play ${formatTokens(amount)} tokens, which is more than 50% of your current balance. Continue?`}
        confirmLabel="Yes, Flip Now"
        onConfirm={executeFlip}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
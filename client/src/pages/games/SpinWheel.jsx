import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { fetchSpinStatus, triggerSpin } from '../../api/spin';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useCountdown } from '../../hooks/useCountdown';
import BalanceBadge from '../../components/BalanceBadge';
import Skeleton from '../../components/Skeleton';
import { useToast } from '../../components/Toast';
import { formatTokens } from '../../utils/formatTokens';

const DEFAULT_SLICES = [50, 100, 25, 250, 75, 500, 10, 150];
const SLICE_COLORS = [
  '#7C3AED',
  '#F59E0B',
  '#10B981',
  '#EC4899',
  '#3B82F6',
  '#EAB308',
  '#6366F1',
  '#14B8A6',
];

export default function SpinWheel() {
  const { applyBalanceUpdate, refreshWallet } = useWallet();
  const { playSound } = useAuth();
  const toast = useToast();

  const [slices, setSlices] = useState(DEFAULT_SLICES);
  const [nextSpinAt, setNextSpinAt] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastPrize, setLastPrize] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { formatted: cooldownText, isExpired } = useCountdown(nextSpinAt);
  const canSpin = !nextSpinAt || isExpired;

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetchSpinStatus();
        if (!active) return;
        if (Array.isArray(res.prizes)) setSlices(res.prizes);
        setNextSpinAt(res.nextSpinAt);
      } catch {
        // Fallback defaults
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleSpin = async () => {
    if (spinning || !canSpin) return;
    setSpinning(true);
    try {
      const res = await triggerSpin();
      const sliceCount = slices.length;
      const sliceAngle = 360 / sliceCount;
      // Align chosen sliceIndex cleanly under top pointer (0 deg)
      const targetOffset = 360 - (res.sliceIndex * sliceAngle + sliceAngle / 2);
      const nextRotation = rotation + 1800 + ((targetOffset - (rotation % 360) + 360) % 360);
      setRotation(nextRotation);

      setTimeout(() => {
        applyBalanceUpdate(res.newBalance);
        setNextSpinAt(res.nextSpinAt);
        setLastPrize(res.prize);
        setHistory((prev) => [{ id: Date.now(), prize: res.prize }, ...prev.slice(0, 9)]);
        setSpinning(false);
        playSound('win');
        toast.success(`Daily Wheel awarded +${formatTokens(res.prize)} free tokens!`);
        refreshWallet();
      }, 3100);
    } catch (err) {
      setSpinning(false);
      toast.error(err.message);
    }
  };

  const gradientStops = slices
    .map((_, idx) => {
      const start = (idx * 100) / slices.length;
      const end = ((idx + 1) * 100) / slices.length;
      return `${SLICE_COLORS[idx % SLICE_COLORS.length]} ${start}% ${end}%`;
    })
    .join(', ');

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

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <div className="glass-card p-6 space-y-6 text-center">
          <div className="space-y-1">
            <h1 className="text-xl font-bold">Daily Free SpinWheel</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Zero token cost. Spin once every 12 hours for bonus virtual tokens.
            </p>
          </div>

          <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute -top-2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-white drop-shadow"
            />

            <div
              style={{
                background: `conic-gradient(${gradientStops})`,
                transform: `rotate(${rotation}deg)`,
                transition: spinning
                  ? 'transform 3s cubic-bezier(0.15, 0.85, 0.2, 1)'
                  : 'none',
              }}
              className="w-full h-full rounded-full border-4 border-white/30 shadow-2xl relative overflow-hidden"
            >
              {slices.map((val, idx) => {
                const angle = (360 / slices.length) * idx + 360 / slices.length / 2;
                return (
                  <span
                    key={`${val}-${idx}`}
                    style={{
                      transform: `rotate(${angle}deg) translateY(-92px)`,
                    }}
                    className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-white drop-shadow"
                  >
                    {val}
                  </span>
                );
              })}
            </div>

            <div className="absolute w-14 h-14 rounded-full bg-surface-dark border-4 border-white/30 flex items-center justify-center text-brand-accent font-bold text-xs shadow-lg">
              FREE
            </div>
          </div>

          {lastPrize && !spinning && (
            <p aria-live="polite" className="text-sm font-bold text-emerald-400">
              You won +{formatTokens(lastPrize)} free tokens!
            </p>
          )}

          <button
            type="button"
            disabled={spinning || !canSpin}
            onClick={handleSpin}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-accent to-orange-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-amberGlow disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-accent"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {spinning
                ? 'Spinning Wheel...'
                : canSpin
                ? 'Spin Free Wheel Now'
                : `Next Free Spin in ${cooldownText}`}
            </span>
          </button>
        </div>
      )}

      <section className="glass-card p-4 space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Recent Spin Rewards
        </h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">Spin the wheel above to claim your reward.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <span
                key={h.id}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              >
                +{formatTokens(h.prize)} tokens
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
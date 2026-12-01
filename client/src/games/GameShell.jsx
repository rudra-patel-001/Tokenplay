import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Coins, RotateCcw } from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { useToast } from '../components/Toast';
import {
  fetchGameStats,
  finishGameSession,
  startGameSession,
} from '../api/games';
import { GAME_REGISTRY } from './registry';
import GamePlay from './GamePlay';

export default function GameShell() {
  const { gameId } = useParams();
  const game = GAME_REGISTRY.find((item) => item.id === gameId);
  const { balance, applyBalanceUpdate, refreshWallet } = useWallet();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [gameSession, setGameSession] = useState(null);
  const [mode, setMode] = useState('paid');
  const [startedAt, setStartedAt] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scoreCandidate, setScoreCandidate] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statsError, setStatsError] = useState('');

  useEffect(() => {
    let active = true;
    fetchGameStats()
      .then((data) => {
        if (active) setStats(data[gameId] || null);
      })
      .catch((error) => {
        if (active) setStatsError(error.message || 'Could not load game statistics.');
      });
    return () => {
      active = false;
    };
  }, [gameId]);

  useEffect(() => {
    if (!startedAt || result) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [startedAt, result]);

  if (!game) return <Navigate to="/not-found" replace />;

  const dailyEarned = stats?.dailyEarned || 0;
  const dailyProgress = Math.min(100, (dailyEarned / game.dailyEarnCap) * 100);
  const canAfford = balance >= game.entryFee;
  const minimumRemaining = Math.max(0, game.minSeconds - elapsedSeconds);

  const begin = async (selectedMode) => {
    setBusy(true);
    try {
      const session = await startGameSession(game.id, selectedMode);
      applyBalanceUpdate(session.newBalance);
      setMode(selectedMode);
      setGameSession(session);
      setStartedAt(Date.now());
      setElapsedSeconds(0);
      setScoreCandidate(null);
      setResult(null);
    } catch (error) {
      toast.error(error.message || 'Could not start this game.');
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    if (scoreCandidate === null || minimumRemaining > 0 || busy) return;
    setBusy(true);
    try {
      if (mode === 'practice') {
        setResult({
          score: scoreCandidate,
          tier: 'Practice',
          reward: 0,
          net: 0,
          entryFee: 0,
          newBalance: balance,
        });
        return;
      }
      const response = await finishGameSession(game.id, gameSession.sessionId, scoreCandidate);
      applyBalanceUpdate(response.newBalance);
      setResult(response);
      fetchGameStats()
        .then((nextStats) => setStats(nextStats[game.id] || null))
        .catch((error) => setStatsError(error.message || 'Could not refresh game statistics.'));
      await refreshWallet();
    } catch (error) {
      toast.error(error.message || 'Could not submit your score.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setGameSession(null);
    setStartedAt(null);
    setElapsedSeconds(0);
    setScoreCandidate(null);
    setResult(null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-5 space-y-5">
      <Link to="/lobby" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-primary">
        <ArrowLeft className="w-4 h-4" /> All games
      </Link>

      <section className="glass-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-brand-primary font-bold">{game.category}</p>
            <h1 className="mt-1 text-2xl font-extrabold">{game.name}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{game.description}</p>
          </div>
          <div className="px-3 py-2 rounded-xl bg-amber-500/10 text-amber-500 flex items-center gap-2 font-bold">
            <Coins className="w-4 h-4" /> {game.entryFee} entry
          </div>
        </div>

        {!gameSession && !result && (
          <>
            {statsError && <p role="alert" className="text-sm text-rose-500">{statsError}</p>}
            <div className="rounded-2xl bg-slate-100 dark:bg-surface-darkElevated p-4">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold">Today&apos;s rewards</span>
                <span className="text-slate-500">{dailyEarned} / {game.dailyEarnCap} tokens</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${dailyProgress}%` }} />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500">
                  <tr><th className="py-2">Tier</th><th>Minimum score</th><th>Reward</th></tr>
                </thead>
                <tbody>
                  {game.tiers.map((tier) => (
                    <tr key={tier.min} className="border-t border-slate-200 dark:border-slate-800">
                      <td className="py-2 font-medium">{tier.label}</td>
                      <td>{tier.min}+</td>
                      <td>{tier.reward} tokens</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!canAfford && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
                <p className="font-semibold">Not enough tokens to start.</p>
                <div className="mt-2 flex gap-4 text-brand-primary">
                  <Link to="/lobby#daily-bonus" className="underline">Daily Bonus</Link>
                  <Link to="/referral" className="underline">Referral</Link>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button className="px-5 py-3 rounded-xl bg-brand-primary text-white font-bold disabled:opacity-40" onClick={() => begin('paid')} disabled={!canAfford || busy}>
                {busy ? 'Starting…' : `Start · ${game.entryFee} tokens`}
              </button>
              <button className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold" onClick={() => begin('practice')} disabled={busy}>
                Practice (free, no rewards)
              </button>
            </div>
            <p className="text-xs text-slate-500">Minimum play time: {game.minSeconds} seconds. Tokens are free virtual points with no cash value.</p>
          </>
        )}

        {gameSession && !result && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl bg-slate-100 dark:bg-surface-darkElevated px-4 py-3 text-sm">
              <span>{mode === 'practice' ? 'Practice mode' : `Entry fee: -${game.entryFee}`}</span>
              <span>Played {elapsedSeconds}s{minimumRemaining ? ` · ${minimumRemaining}s minimum remaining` : ''}</span>
            </div>
            <GamePlay
              key={`${game.id}-${gameSession.sessionId || 'practice'}`}
              gameId={game.id}
              onComplete={setScoreCandidate}
            />
            {scoreCandidate !== null && (
              <div className="rounded-xl bg-slate-100 dark:bg-surface-darkElevated p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">Score ready: {scoreCandidate}</p>
                <button className={buttonClass} onClick={finish} disabled={minimumRemaining > 0 || busy}>
                  {busy ? 'Submitting…' : minimumRemaining ? `Wait ${minimumRemaining}s` : 'Submit Score'}
                </button>
              </div>
            )}
          </div>
        )}

        {result && (
          <div className="text-center rounded-2xl bg-emerald-500/10 p-6 space-y-3">
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-500">Game complete · {result.tier}</p>
            <p className="text-3xl font-extrabold">Score {result.score}</p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <span>Entry: -{result.entryFee}</span>
              <span>Reward: +{result.reward}</span>
              <strong className={result.net >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                Net: {result.net >= 0 ? '+' : ''}{result.net}
              </strong>
            </div>
            <p className="text-xs text-slate-500">New balance: {result.newBalance} tokens</p>
            {result.dailyEarnCap && (
              <p className="text-xs text-slate-500">Daily rewards: {result.dailyEarned} / {result.dailyEarnCap}</p>
            )}
            <button className="mt-2 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-primary text-white font-bold" onClick={reset}>
              <RotateCcw className="w-4 h-4" /> Play Again
            </button>
          </div>
        )}
      </section>

      <p className="text-center text-[11px] text-slate-500">
        Virtual tokens only — no purchase, deposit, withdrawal, or cash value.
      </p>
    </div>
  );
}

const buttonClass = 'px-4 py-2 rounded-xl bg-brand-primary text-white text-sm font-semibold disabled:opacity-40';

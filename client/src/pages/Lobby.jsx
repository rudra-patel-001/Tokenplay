import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  Clock3,
  Coins,
  Gamepad2,
  Grid2X2,
  Search,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { claimDailyBonus, fetchDailyBonusStatus } from '../api/games';
import { fetchLeaderboard } from '../api/leaderboard';
import { GAME_REGISTRY } from '../games/registry';
import GameCard from '../components/GameCard';
import Leaderboard from '../components/Leaderboard';
import Skeleton from '../components/Skeleton';
import { useToast } from '../components/Toast';

const GAME_ICONS = {
  snake: Gamepad2,
  '2048': Grid2X2,
  'memory-match': Brain,
  'whack-a-mole': Zap,
  'reaction-timer': Clock3,
  'timed-quiz': Brain,
  'tic-tac-toe': Grid2X2,
  runner: Sparkles,
};
const GRADIENTS = [
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-orange-600',
  'from-violet-600 to-indigo-700',
  'from-rose-500 to-orange-600',
];
const FAVORITES_KEY = 'tp_game_favorites';
const RECENT_KEY = 'tp_recent_games';

function getStoredList(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function formatRemaining(target, currentTime = Date.now()) {
  if (!target) return '';
  const seconds = Math.max(0, Math.ceil((new Date(target).getTime() - currentTime) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return `${hours}h ${minutes}m ${remainder}s`;
}

export default function Lobby() {
  const { user } = useAuth();
  const { balance, applyBalanceUpdate } = useWallet();
  const toast = useToast();
  const [bonus, setBonus] = useState(null);
  const [bonusLoading, setBonusLoading] = useState(false);
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('all');
  const [favorites, setFavorites] = useState(() => getStoredList(FAVORITES_KEY));
  const [recent, setRecent] = useState(() => getStoredList(RECENT_KEY));
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let active = true;
    Promise.all([fetchDailyBonusStatus(), fetchLeaderboard('daily')])
      .then(([bonusData, leaderboardData]) => {
        if (!active) return;
        setBonus(bonusData);
        setLeaders(leaderboardData);
      })
      .catch((error) => toast.error(error.message || 'Could not load lobby data.'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(GAME_REGISTRY.map((game) => game.category))],
    []
  );
  const filteredGames = useMemo(() => {
    let games = GAME_REGISTRY.filter((game) => (
      (category === 'All' || game.category === category) &&
      `${game.name} ${game.description}`.toLowerCase().includes(search.toLowerCase())
    ));
    if (view === 'favorites') games = games.filter((game) => favorites.includes(game.id));
    if (view === 'recent') games = games.filter((game) => recent.includes(game.id))
      .sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    return games;
  }, [category, search, view, favorites, recent]);

  const toggleFavorite = (gameId) => {
    const next = favorites.includes(gameId)
      ? favorites.filter((id) => id !== gameId)
      : [gameId, ...favorites];
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  const markPlayed = (gameId) => {
    const next = [gameId, ...recent.filter((id) => id !== gameId)].slice(0, 8);
    setRecent(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const claimBonus = async () => {
    setBonusLoading(true);
    try {
      const response = await claimDailyBonus();
      applyBalanceUpdate(response.newBalance);
      setBonus({ amount: response.amount, nextClaimAt: response.nextClaimAt, available: false });
      toast.success(`+${response.amount} free tokens added`);
    } catch (error) {
      toast.error(error.message || 'Could not claim daily bonus.');
    } finally {
      setBonusLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 p-5 text-white shadow-2xl shadow-indigo-950/20 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 left-1/3 -z-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="grid items-center gap-6 min-[900px]:grid-cols-3 lg:gap-8">
          <div className="min-[900px]:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-200 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              TokenPlay · Skill Arcade
            </div>
            <p className="mt-5 text-sm text-slate-300">
              Welcome back, <span className="font-semibold text-white">{user?.name}</span>
            </p>
            <h1 className="mt-2 max-w-xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Play smart.
              <span className="block bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300 bg-clip-text text-transparent">
                Earn by skill.
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
              Pick a challenge, sharpen your score, and collect free virtual tokens. Practice is always free.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                  <Coins className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[10px] uppercase tracking-wider text-slate-300">Your balance</span>
                  <span className="font-bold tabular-nums">{balance.toLocaleString()} tokens</span>
                </span>
              </div>
              <a href="#game-library" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 transition hover:bg-violet-100">
                Explore games <Gamepad2 className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-4 text-[11px] text-slate-400">
              Free virtual tokens only · no purchase, deposit, or cash value
            </p>
          </div>

          <section id="daily-bonus" className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.08] p-5 shadow-xl backdrop-blur-md sm:p-6">
            <div className="absolute -right-5 -top-7 h-28 w-28 rounded-full bg-amber-300/10 blur-xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-slate-950 shadow-lg shadow-orange-950/20">
                  <Sparkles className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-xl font-extrabold">Your daily bonus</h2>
                <p className="mt-1 text-sm text-slate-300">A little boost for today&apos;s next challenge.</p>
              </div>
              <span className="rounded-full border border-amber-200/20 bg-amber-200/10 px-3 py-1 text-xs font-bold text-amber-200">
                +100
              </span>
            </div>
            <div className="relative mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/30 px-4 py-3">
              <span className="text-xs text-slate-300">Claim once every 24 hours</span>
              <span className="text-xs font-semibold text-emerald-300">{bonus?.available ? 'Ready to claim' : 'Free refill'}</span>
            </div>
            <button
              type="button"
              onClick={claimBonus}
              disabled={bonusLoading || loading || (bonus && !bonus.available)}
              className="relative mt-3 w-full rounded-2xl bg-gradient-to-r from-amber-300 to-orange-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-orange-950/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {bonusLoading ? 'Claiming…' : bonus?.available ? 'Claim 100 free tokens' : bonus?.nextClaimAt ? `Available in ${formatRemaining(bonus.nextClaimAt, now)}` : 'Checking bonus…'}
            </button>
          </section>
        </div>
      </section>

      <section id="game-library" aria-labelledby="games-heading" className="scroll-mt-24 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-primary dark:text-violet-300">Choose your challenge</p>
            <h2 id="games-heading" className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Skill Games</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Eight original games. 20 tokens to enter, or practice free.</p>
          </div>
          <label className="relative w-full md:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find your next game…"
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 dark:border-slate-800 dark:bg-surface-darkCard"
            />
          </label>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['all', 'All games'],
              ['favorites', 'Favorites'],
              ['recent', 'Recently played'],
            ].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${view === id ? 'bg-slate-900 text-white shadow-md dark:bg-white dark:text-slate-900' : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-surface-darkCard dark:text-slate-300'}`}>
                {label}
              </button>
            ))}
            <span className="mx-1 hidden h-6 w-px bg-slate-300 dark:bg-slate-700 sm:block" />
            {categories.map((item) => (
              <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${category === item ? 'bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/20 dark:text-violet-300' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
                {item}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{filteredGames.length}</span> games
          </p>
        </div>

        {filteredGames.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4">
            {filteredGames.map((game, index) => (
              <GameCard
                key={game.id}
                title={game.name}
                description={game.description}
                badge={`${game.entryFee} token entry`}
                entryFee={game.entryFee}
                minSeconds={game.minSeconds}
                category={game.category}
                gradient={GRADIENTS[index % GRADIENTS.length]}
                icon={GAME_ICONS[game.id] || Gamepad2}
                to={`/games/${game.id}`}
                isFavorite={favorites.includes(game.id)}
                onFavorite={() => toggleFavorite(game.id)}
                onPlay={() => markPlayed(game.id)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 text-center text-sm text-slate-500">
            No games match this selection.
          </div>
        )}
      </section>

      <section aria-labelledby="mini-lb-heading" className="glass-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="mini-lb-heading" className="text-base font-bold flex items-center gap-2">
            <Trophy className="w-4 h-4 text-brand-accent" />
            Today&apos;s Top Players
          </h2>
          <Link to="/leaderboard" className="text-xs font-semibold text-brand-primary hover:underline">
            View full rankings
          </Link>
        </div>
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : (
          <Leaderboard rows={leaders} compact />
        )}
      </section>

      <footer className="pb-2 text-center text-[11px] text-slate-500">
        Tokens are free virtual points only. No purchase, deposit, withdrawal, or cash value.
      </footer>
    </div>
  );
}

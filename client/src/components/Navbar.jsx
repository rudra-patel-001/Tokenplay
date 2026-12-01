import { Link, NavLink } from 'react-router-dom';
import {
  Gamepad2,
  Moon,
  Sun,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BalanceBadge from './BalanceBadge';

const NAV_ITEMS = [
  { to: '/lobby', label: 'Lobby', icon: Gamepad2 },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/referral', label: 'Referral', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Navbar() {
  const { isAuthenticated, theme, toggleTheme, soundEnabled, toggleSound } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-surface-dark/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <Link
          to={isAuthenticated ? '/lobby' : '/login'}
          className="flex items-center gap-2 font-bold text-lg tracking-tight focus:outline-none focus:ring-2 focus:ring-brand-primary rounded-lg"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center text-white shadow-glow">
            <Gamepad2 className="w-4 h-4" />
          </span>
          <span>
            Token<span className="text-brand-primary">Play</span>
          </span>
        </Link>

        {isAuthenticated && (
          <nav aria-label="Primary Desktop Navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                    isActive
                      ? 'bg-brand-primary/15 text-brand-primary dark:text-violet-300'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-1.5">
          {isAuthenticated && <BalanceBadge compact />}

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-brand-primary" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
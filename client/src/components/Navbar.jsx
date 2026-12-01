import { Link } from 'react-router-dom';
import {
  Gamepad2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BalanceBadge from './BalanceBadge';

export default function Navbar() {
  const { isAuthenticated, theme, toggleTheme, soundEnabled, toggleSound } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-orange-200/60 bg-[#dc5f18]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-14 items-center justify-between gap-2 px-3">
        <Link
          to={isAuthenticated ? '/lobby' : '/login'}
          className="flex items-center gap-2 font-bold text-lg tracking-tight focus:outline-none focus:ring-2 focus:ring-brand-primary rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-glow">
            <Gamepad2 className="w-4 h-4" />
          </span>
          <span>
            Token<span className="text-amber-300">Play</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          {isAuthenticated && <BalanceBadge compact />}

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className="rounded-xl border border-white/30 p-2 text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/70"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title="Toggle theme"
            className="rounded-xl border border-white/30 p-2 text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/70"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
import { NavLink } from 'react-router-dom';
import { Gamepad2, Trophy, User, Users, Wallet } from 'lucide-react';

const ITEMS = [
  { to: '/lobby', label: 'Lobby', icon: Gamepad2 },
  { to: '/leaderboard', label: 'Ranks', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/referral', label: 'Invite', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-primary ${
                isActive
                  ? 'text-brand-primary dark:text-violet-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
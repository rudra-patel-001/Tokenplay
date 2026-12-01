import { NavLink } from 'react-router-dom';
import { Gamepad2, Trophy, User, Users, Wallet } from 'lucide-react';

const ITEMS = [
  { to: '/lobby', label: 'Lobby', icon: Gamepad2 },
  { to: '/leaderboard', label: 'Ranks', icon: Trophy },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/referral', label: 'Earn', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[420px] -translate-x-1/2 border-t border-orange-200 bg-[#fff4eb]/95 backdrop-blur-md"
    >
      <div className="grid h-16 grid-cols-5">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-primary ${
                isActive ? 'text-orange-600' : 'text-slate-500 hover:text-orange-700'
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
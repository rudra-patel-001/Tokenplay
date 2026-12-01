import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Copy,
  Crown,
  Gift,
  Headphones,
  Languages,
  LogOut,
  Moon,
  Pencil,
  Settings,
  ShieldCheck,
  Sun,
  Ticket,
  WalletCards,
  ChartNoAxesCombined,
  Gamepad2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { useToast } from '../components/Toast';

const MENU_ITEMS = [
  { label: 'Notifications', icon: Bell, badge: '1' },
  { label: 'Coupons', icon: Ticket },
  { label: 'Balance Record', icon: WalletCards },
  { label: 'Game History', icon: Gamepad2 },
  { label: 'Game Statistics', icon: ChartNoAxesCombined },
  { label: 'Account & Security', icon: ShieldCheck },
  { label: 'Live Support', icon: Headphones },
  { label: 'Gifts', icon: Gift },
  { label: 'Language', icon: Languages, value: 'EN' },
  { label: 'Settings', icon: Settings },
];

export default function Profile() {
  const {
    user,
    logout,
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    updateDisplayName,
  } = useAuth();
  const navigate = useNavigate();
  const { balance } = useWallet();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [activePanel, setActivePanel] = useState(null);
  const [nameDraft, setNameDraft] = useState('');
  const [couponDraft, setCouponDraft] = useState('');
  const [language, setLanguage] = useState(() => sessionStorage.getItem('tp_language') || 'EN');

  const uid = user?.id || '499324';
  const displayName = user?.name || user?.displayName || user?.username || 'MemberNNGLO9NN';

  const copyUid = async () => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopied(true);
      toast.success('UID copied');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('Could not copy UID');
    }
  };

  const openNameEditor = () => {
    setNameDraft(displayName);
    setActivePanel('name');
  };

  const saveName = () => {
    try {
      updateDisplayName(nameDraft);
      toast.success('Profile name updated');
      setActivePanel(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleLanguage = () => {
    const nextLanguage = language === 'EN' ? 'HI' : 'EN';
    setLanguage(nextLanguage);
    sessionStorage.setItem('tp_language', nextLanguage);
    toast.success(`Language changed to ${nextLanguage}`);
  };

  const handleMenu = (label) => {
    if (label === 'Balance Record') {
      navigate('/wallet');
      return;
    }
    if (label === 'Game History') {
      navigate('/lobby');
      return;
    }
    if (label === 'Game Statistics') {
      navigate('/leaderboard');
      return;
    }
    if (label === 'Language') {
      toggleLanguage();
      return;
    }
    if (label === 'Settings') {
      setActivePanel('settings');
      return;
    }

    const panelMap = {
      Notifications: 'notifications',
      Coupons: 'coupons',
      'Account & Security': 'security',
      'Live Support': 'support',
      Gifts: 'gifts',
    };
    setActivePanel(panelMap[label] || null);
  };

  return (
    <div className="max-w-lg mx-auto px-3 sm:px-4 py-5 space-y-4">
      <section className="overflow-hidden rounded-[22px] bg-gradient-to-br from-amber-400 via-orange-400 to-orange-500 text-white shadow-lg">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-16 h-16 shrink-0 rounded-full border-2 border-white/70 bg-slate-700 overflow-hidden flex items-center justify-center shadow-md">
              <span className="text-2xl font-bold">{displayName.charAt(0).toUpperCase()}</span>
            </div>
            <div className="min-w-0">
              <button
                type="button"
                onClick={copyUid}
                className="flex items-center gap-1.5 text-base font-semibold hover:opacity-90"
              >
                UID: {uid}
                {copied ? <span className="text-xs">Copied</span> : <Copy className="w-4 h-4" />}
              </button>
              <button type="button" onClick={openNameEditor} className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                <span className="truncate">{displayName}</span>
                <Pencil className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <Crown className="w-10 h-10 text-white drop-shadow-md" />
            <span className="mt-1 rounded-full bg-white px-3 py-0.5 text-[11px] font-bold text-amber-500">VIP 0</span>
          </div>
        </div>

        <div className="mx-5 mb-5 rounded-2xl bg-white px-4 py-4 text-slate-800 shadow-md">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-2xl font-extrabold text-amber-500">
                {Number(balance).toLocaleString('en-IN')} <span className="text-sm">tokens</span>
              </p>
            </div>
            <div className="flex items-center gap-6 sm:gap-8">
              <Link to="/lobby#daily-bonus" className="flex flex-col items-center gap-1 text-xs font-medium">
                <span className="w-11 h-11 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Gift className="w-6 h-6" />
                </span>
                Daily Bonus
              </Link>
              <Link to="/wallet" className="flex flex-col items-center gap-1 text-xs font-medium">
                <span className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <WalletCards className="w-6 h-6" />
                </span>
                Token History
              </Link>
            </div>
          </div>
        </div>
      </section>

      {activePanel && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActivePanel(null);
          }}
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-surface-darkCard border border-slate-200 dark:border-slate-700 p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold">
                {activePanel === 'name' && 'Edit Profile Name'}
                {activePanel === 'notifications' && 'Notifications'}
                {activePanel === 'coupons' && 'Coupons'}
                {activePanel === 'security' && 'Account & Security'}
                {activePanel === 'support' && 'Live Support'}
                {activePanel === 'gifts' && 'Gifts'}
                {activePanel === 'settings' && 'Settings'}
              </h2>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Close"
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activePanel === 'name' && (
              <div className="space-y-4">
                <input
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  maxLength={30}
                  autoFocus
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-surface-darkElevated focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
                <button
                  type="button"
                  onClick={saveName}
                  className="w-full py-3 rounded-xl bg-brand-primary text-white font-semibold"
                >
                  Save Name
                </button>
              </div>
            )}

            {activePanel === 'notifications' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-3">
                  <p className="font-semibold text-sm">Welcome bonus activated</p>
                  <p className="mt-1 text-xs text-slate-500">Your free virtual token wallet is ready.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toast.success('Notifications marked as read');
                    setActivePanel(null);
                  }}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  Mark All as Read
                </button>
              </div>
            )}

            {activePanel === 'coupons' && (
              <form
                className="space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                }}
              >
                <input
                  value={couponDraft}
                  onChange={(event) => setCouponDraft(event.target.value)}
                  placeholder="Enter coupon code"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-surface-darkElevated focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!couponDraft.trim()) {
                      toast.error('Enter a coupon code');
                      return;
                    }
                    toast.error('Coupon is invalid or expired');
                  }}
                  className="w-full py-3 rounded-xl bg-brand-primary text-white font-semibold"
                >
                  Apply Coupon
                </button>
              </form>
            )}

            {activePanel === 'security' && (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-surface-darkElevated">
                  <span>Email</span>
                  <span className="text-slate-500">{user?.email || 'Not available'}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-surface-darkElevated">
                  <span>Session</span>
                  <span className="text-emerald-500 font-semibold">Active</span>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info('Password change requires backend setup')}
                  className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Change Password
                </button>
              </div>
            )}

            {activePanel === 'support' && (
              <div className="space-y-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Describe your issue and our support team will help you.
                </p>
                <textarea
                  rows="4"
                  placeholder="Type your message..."
                  className="w-full resize-none px-3.5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-surface-darkElevated focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
                <button
                  type="button"
                  onClick={() => {
                    toast.success('Support request submitted');
                    setActivePanel(null);
                  }}
                  className="w-full py-3 rounded-xl bg-brand-primary text-white font-semibold"
                >
                  Send Request
                </button>
              </div>
            )}

            {activePanel === 'gifts' && (
              <div className="text-center py-3">
                <Gift className="w-10 h-10 mx-auto text-amber-500" />
                <p className="mt-3 font-semibold">No gifts available</p>
                <p className="mt-1 text-xs text-slate-500">New rewards will appear here.</p>
              </div>
            )}

            {activePanel === 'settings' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full px-4 py-3 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <span>Theme</span>
                  <span className="text-sm text-slate-500 capitalize">{theme}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleSound}
                  className="w-full px-4 py-3 flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <span>Sound Effects</span>
                  <span className="text-sm text-slate-500">{soundEnabled ? 'On' : 'Off'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <section className="rounded-2xl bg-white dark:bg-surface-darkCard border border-slate-200/70 dark:border-slate-800 overflow-hidden shadow-sm">
        {MENU_ITEMS.map(({ label, icon: Icon, badge, value }) => (
          <button
            key={label}
            type="button"
            onClick={() => handleMenu(label)}
            className="w-full min-h-[58px] px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 last:border-b-0 text-left text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50"
          >
            <span className="w-9 h-9 shrink-0 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </span>
            <span className="flex-1 text-[15px] font-medium">{label}</span>
            {badge && (
              <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                {badge}
              </span>
            )}
            {(value || label === 'Language') && (
              <span className="text-sm text-slate-500">
                {label === 'Language' ? language : value}
              </span>
            )}
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>
        ))}

        <button
          type="button"
          onClick={toggleTheme}
          className="w-full min-h-[58px] px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <span className="w-9 h-9 shrink-0 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 flex items-center justify-center">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </span>
          <span className="flex-1 text-[15px] font-medium">Theme</span>
          <span className="text-sm text-slate-500 capitalize">{theme}</span>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          className="w-full min-h-[58px] px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <span className="w-9 h-9 shrink-0 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 flex items-center justify-center">
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </span>
          <span className="flex-1 text-[15px] font-medium">Sound Effects</span>
          <span className="text-sm text-slate-500">{soundEnabled ? 'On' : 'Off'}</span>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>

        <Link
          to="/login"
          onClick={logout}
          className="w-full min-h-[58px] px-4 flex items-center gap-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
        >
          <span className="w-9 h-9 shrink-0 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <LogOut className="w-5 h-5" />
          </span>
          <span className="flex-1 text-[15px] font-medium">Log Out</span>
          <ChevronRight className="w-5 h-5" />
        </Link>
      </section>
    </div>
  );
}
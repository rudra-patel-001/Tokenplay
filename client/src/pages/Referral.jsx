import { useEffect, useState } from 'react';
import {
  BadgePercent,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Gift,
  HandCoins,
  Link as LinkIcon,
  Share2,
  Users,
  UserPlus,
  WalletCards,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchReferralInfo } from '../api/referral';
import Skeleton from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { formatTokens } from '../utils/formatTokens';

const EARN_OPTIONS = [
  { id: 'bonus', label: 'Bonus Details', icon: HandCoins },
  { id: 'invitees', label: 'Invitees Overview', icon: Users },
  { id: 'new-invitees', label: 'New Invitees', icon: UserPlus },
  { id: 'rules', label: 'Invitation Rules', icon: BookOpenCheck },
  { id: 'rate', label: 'Reward Rate', icon: BadgePercent },
  { id: 'gift-code', label: 'Gift Code', icon: Gift },
];

export default function Referral() {
  const toast = useToast();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeDetail, setActiveDetail] = useState(null);

  const loadInfo = async () => {
    setLoading(true);
    setError('');
    try {
      setInfo(await fetchReferralInfo());
    } catch (err) {
      setError(err.message || 'Could not load your invite information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInfo();
  }, []);

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard!`);
    } catch {
      toast.error('Could not copy automatically. Please copy manually.');
    }
  };

  const handleShare = async () => {
    if (!info) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join me on TokenPlay',
          text: `Use my invite code ${info.code} to get free virtual tokens on TokenPlay.`,
          url: info.link,
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    await copyText(info.link, 'Invite link');
  };

  const openOption = (id) => {
    if (id === 'invite-code') {
      copyText(info.code, 'Invite code');
      return;
    }
    setActiveDetail(id);
  };

  const renderDetail = () => {
    if (activeDetail === 'bonus') {
      return (
        <>
          <p className="text-sm leading-6 text-slate-600">
            Your invite rewards total <strong>{formatTokens(info.bonusEarned)} virtual tokens</strong>.
            Tokens are for free gameplay only and have no cash value.
          </p>
          <Link
            to="/wallet"
            onClick={() => setActiveDetail(null)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white"
          >
            <WalletCards className="h-4 w-4" />
            View token history
          </Link>
        </>
      );
    }

    if (activeDetail === 'invitees') {
      return (
        <p className="text-sm leading-6 text-slate-600">
          You have invited <strong>{info.invitedCount}</strong> {info.invitedCount === 1 ? 'friend' : 'friends'}.
          Invitee names and individual activity are not available here.
        </p>
      );
    }

    if (activeDetail === 'new-invitees') {
      return (
        <p className="text-sm leading-6 text-slate-600">
          Your account has {info.invitedCount} total {info.invitedCount === 1 ? 'invite' : 'invites'}.
          A recent-invite list is not available yet.
        </p>
      );
    }

    if (activeDetail === 'rules') {
      return (
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-600">
          <li>Share your invite code or signup link with a friend.</li>
          <li>When they register with your code, both accounts receive 100 free virtual tokens.</li>
          <li>Virtual tokens can only be used for gameplay and cannot be redeemed for money.</li>
        </ol>
      );
    }

    if (activeDetail === 'rate') {
      return (
        <p className="text-sm leading-6 text-slate-600">
          Each eligible friend signup adds 100 free virtual tokens to your account. This is a fixed
          gameplay reward, not a cash commission or withdrawable balance.
        </p>
      );
    }

    return (
      <p className="text-sm leading-6 text-slate-600">
        Gift codes are not currently available for TokenPlay accounts.
      </p>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-[#f36b12]">
      <div className="mx-auto min-h-[100dvh] w-full max-w-[420px] bg-gradient-to-b from-[#ff8c1f] via-[#f97816] to-[#f35d0b] pb-20 shadow-2xl shadow-orange-950/20">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 rounded-b-[22px] bg-[#dc5f18] px-4 text-white shadow-sm">
          <button
            type="button"
            aria-label="Back to home"
            onClick={() => navigate('/lobby')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-white/10"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-extrabold">Earn</h1>
        </header>

        <main className="space-y-4 px-4 pb-5 pt-4">
          {loading ? (
            <Skeleton className="h-[420px] w-full rounded-2xl bg-white/30" />
          ) : error ? (
            <section className="rounded-2xl bg-white p-5 text-center shadow-sm">
              <p className="text-sm text-rose-600">{error}</p>
              <button
                type="button"
                onClick={loadInfo}
                className="mt-4 rounded-xl bg-orange-500 px-4 py-2 text-sm font-bold text-white"
              >
                Try again
              </button>
            </section>
          ) : (
            <>
              <section className="rounded-xl bg-[#fff0e7] px-5 py-7 text-center shadow-sm">
                <p className="text-sm font-semibold text-slate-700">Total referral rewards</p>
                <p className="mt-1 text-[28px] font-extrabold leading-none text-amber-400">
                  {formatTokens(info.bonusEarned)} <span className="text-base">tokens</span>
                </p>
              </section>

              <section className="overflow-hidden rounded-xl bg-white shadow-sm">
                <div className="grid grid-cols-2 gap-3 px-4 py-5 text-center">
                  <div>
                    <p className="rounded-full bg-[#fff3eb] py-1.5 font-bold text-amber-400">
                      {formatTokens(100)}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">Per eligible invite</p>
                  </div>
                  <div>
                    <p className="rounded-full bg-[#fff3eb] py-1.5 font-bold text-amber-400">
                      {info.invitedCount}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">Friends invited</p>
                  </div>
                </div>
                <div className="border-t border-orange-200 px-4 py-5 text-center">
                  <p className="text-xs text-slate-500">
                    Free virtual rewards · no purchase or cash value
                  </p>
                </div>
              </section>

              <button
                type="button"
                onClick={handleShare}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-extrabold text-white shadow-md shadow-orange-950/15"
              >
                <Share2 className="h-4 w-4" />
                INVITE FRIENDS
              </button>

              <section className="overflow-hidden rounded-xl bg-white px-4 shadow-sm">
                <button
                  type="button"
                  onClick={() => openOption('invite-code')}
                  className="flex min-h-[50px] w-full items-center gap-3 border-b border-orange-200 text-left"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                    <LinkIcon className="h-4 w-4" />
                  </span>
                  <span className="flex-1 text-sm text-slate-700">Invite Code</span>
                  <span className="text-xs font-medium text-slate-600">{info.code}</span>
                  <Copy className="h-4 w-4 text-amber-500" />
                </button>
                {EARN_OPTIONS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openOption(id)}
                    className="flex min-h-[50px] w-full items-center gap-3 border-b border-orange-200 text-left last:border-b-0"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 text-sm text-slate-700">{label}</span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </button>
                ))}
              </section>

              <p className="px-2 text-center text-[11px] leading-4 text-white/85">
                TokenPlay rewards are virtual tokens for gameplay only. They are not money and
                cannot be withdrawn or exchanged.
              </p>
            </>
          )}
        </main>

        {activeDetail && info && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="earn-detail-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveDetail(null);
            }}
          >
            <section className="w-full max-w-[420px] rounded-t-3xl bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h2 id="earn-detail-title" className="text-lg font-bold text-slate-800">
                  {EARN_OPTIONS.find((option) => option.id === activeDetail)?.label}
                </h2>
                <button
                  type="button"
                  aria-label="Close details"
                  onClick={() => setActiveDetail(null)}
                  className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderDetail()}
              {activeDetail === 'gift-code' && (
                <ClipboardList className="mx-auto mt-5 h-8 w-8 text-orange-500" />
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

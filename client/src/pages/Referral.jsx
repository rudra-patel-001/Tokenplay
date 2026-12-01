import { useEffect, useState } from 'react';
import { Check, Copy, Gift, Share2, Users } from 'lucide-react';
import { fetchReferralInfo } from '../api/referral';
import Skeleton from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { formatTokens } from '../utils/formatTokens';

export default function Referral() {
  const toast = useToast();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const loadInfo = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchReferralInfo();
      setInfo(data);
    } catch (err) {
      setError(err.message);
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
      setCopied(true);
      toast.success(`${label} copied to clipboard!`);
      setTimeout(() => setCopied(false), 2000);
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
          text: `Sign up on TokenPlay with my invite code ${info.code} and get 1,100 free virtual tokens!`,
          url: info.link,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    copyText(info.link, 'Invite link');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : error ? (
        <div className="glass-card p-6 text-center space-y-3">
          <p className="text-sm text-rose-400">{error}</p>
          <button
            type="button"
            onClick={loadInfo}
            className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <section className="glass-card p-5 space-y-4">
            <div className="space-y-1">
              <h1 className="text-xl font-bold">Invite Friends, Earn Bonus Tokens</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Both you and your friend receive +100 free virtual tokens when they sign up with your code.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-brand-primary/10 border border-brand-primary/30 flex items-center justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                  Your Invite Code
                </span>
                <span className="text-2xl font-mono font-extrabold tracking-widest text-brand-primary dark:text-violet-300">
                  {info.code}
                </span>
              </div>

              <button
                type="button"
                onClick={() => copyText(info.code, 'Invite code')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primaryHover focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>Copy Code</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={info.link}
                aria-label="Referral link"
                className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-surface-darkElevated text-xs text-slate-600 dark:text-slate-300"
              />
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-brand-primary/50 text-brand-primary dark:text-violet-300 text-xs font-bold hover:bg-brand-primary/10 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Link</span>
              </button>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/15 text-brand-primary flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Friends Joined</p>
                <p className="text-xl font-extrabold">{info.invitedCount}</p>
              </div>
            </div>

            <div className="glass-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-accent/15 text-brand-accent flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Bonus Earned</p>
                <p className="text-xl font-extrabold text-amber-400">
                  +{formatTokens(info.bonusEarned)}
                </p>
              </div>
            </div>
          </div>

          <section className="glass-card p-5 space-y-3">
            <h2 className="text-sm font-bold">How It Works</h2>
            <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
              <li>Share your unique invite code or signup link with a friend.</li>
              <li>Your friend registers on TokenPlay and receives 1,000 starter tokens + 100 bonus tokens.</li>
              <li>Your virtual token wallet is automatically credited +100 bonus tokens.</li>
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
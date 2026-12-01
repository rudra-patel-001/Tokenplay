import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';

export default function GameCard({
  title,
  description,
  badge,
  gradient,
  icon: Icon,
  category,
  to,
  entryFee,
  minSeconds,
  isFavorite = false,
  onFavorite,
  onPlay,
}) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-950/10 dark:border-slate-800 dark:bg-surface-darkCard">
      <div className={`relative h-32 overflow-hidden bg-gradient-to-br ${gradient}`}>
        <div className="absolute -right-7 -top-10 h-36 w-36 rounded-full border-[18px] border-white/10" />
        <div className="absolute -bottom-12 left-20 h-32 w-32 rounded-full bg-white/10 blur-xl" />
        <div className="relative flex h-full items-start justify-between p-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/20 text-white shadow-lg backdrop-blur-sm">
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2">
            {badge && (
              <span className="rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                {badge}
              </span>
            )}
            {onFavorite && (
              <button
                type="button"
                onClick={onFavorite}
                aria-label={isFavorite ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
                className="rounded-full border border-white/20 bg-black/20 p-2 text-amber-200 backdrop-blur-sm transition hover:bg-black/40"
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-primary dark:text-violet-300">
            {category}
          </span>
          {minSeconds && <span className="text-[10px] text-slate-500">{minSeconds}s min</span>}
        </div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="mt-1 min-h-10 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {description}
        </p>
        <div className="mt-auto pt-4">
          {entryFee !== undefined && (
            <p className="mb-3 text-xs font-semibold text-amber-500">
              {entryFee} tokens <span className="font-normal text-slate-500">· earn by skill</span>
            </p>
          )}
        <Link
          to={to}
          onClick={onPlay}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-800 transition group-hover:bg-brand-primary group-hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary dark:bg-slate-800 dark:text-slate-100 dark:group-hover:bg-brand-primary"
        >
          <span>Play game</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        </div>
      </div>
    </article>
  );
}
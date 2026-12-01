import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="glass-card p-8">
        <SearchX className="w-12 h-12 mx-auto mb-4 text-brand-primary" />
        <p className="text-sm font-semibold text-brand-primary">404</p>
        <h1 className="mt-1 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you requested does not exist.
        </p>
        <Link
          to="/lobby"
          className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary text-white font-semibold hover:bg-brand-primaryHover"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to lobby
        </Link>
      </div>
    </div>
  );
}
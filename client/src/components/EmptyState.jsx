import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="glass-card p-8 text-center flex flex-col items-center justify-center gap-2">
      <div className="w-12 h-12 rounded-2xl bg-brand-primary/15 text-brand-primary flex items-center justify-center">
        <Inbox className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{title}</h3>
      {message && (
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
          {message}
        </p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
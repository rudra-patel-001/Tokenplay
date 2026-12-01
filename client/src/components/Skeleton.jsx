export default function Skeleton({ className = 'h-6 w-full' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800/90 ${className}`}
    />
  );
}
export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-white/[0.05]" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-white/[0.03]" />
      ))}
    </div>
  );
}

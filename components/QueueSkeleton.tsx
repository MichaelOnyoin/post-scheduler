export function SkeletonColumn() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="h-3 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-white/10" />
      <div className="space-y-2.5">
        {[0, 1].map((row) => (
          <div
            key={row}
            className="animate-pulse rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="h-3 w-3/4 rounded-full bg-zinc-200 dark:bg-white/10" />
            <div className="mt-2 h-3 w-1/2 rounded-full bg-zinc-200 dark:bg-white/10" />
            <div className="mt-4 h-3 w-28 rounded-full bg-zinc-100 dark:bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyColumn({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300/80 bg-zinc-50/60 px-4 py-8 text-center dark:border-white/10 dark:bg-white/[0.02]">
      <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">{title}</p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{hint}</p>
    </div>
  );
}

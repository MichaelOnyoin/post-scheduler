import { STATUS_DOT, STATUS_LABELS, MAX_POST_LENGTH } from "@/lib/utils";

const TONE: Record<PostStatus, string> = {
  scheduled:
    "bg-emerald-50 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
  draft:
    "bg-amber-50 text-amber-700 ring-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
  posted:
    "bg-zinc-100 text-zinc-600 ring-zinc-500/15 dark:bg-white/5 dark:text-zinc-300 dark:ring-white/10",
};

/**
 * Renders a queued post. Purely presentational: every date string arrives
 * preformatted from the server (see `app/queue-data.ts`), so rendering this
 * component is deterministic on both sides of hydration.
 */
export default function PostElement({ post }: { post: EnrichedPost }) {
  return (
    <article className="group rounded-xl border border-zinc-200/80 bg-white p-3.5 transition hover:border-zinc-300 hover:shadow-sm dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20">
      <div className="flex items-start justify-between gap-3">
        <p className="line-clamp-3 text-sm leading-relaxed text-zinc-800 dark:text-zinc-100">
          {post.content}
        </p>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${TONE[post.status]}`}
        >
          <span className={`size-1.5 rounded-full ${STATUS_DOT[post.status]}`} />
          {STATUS_LABELS[post.status]}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="size-3.5 text-zinc-400 dark:text-zinc-500"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .2.08.39.22.53l3 3a.75.75 0 1 0 1.06-1.06L10.75 9.69V5Z"
              clipRule="evenodd"
            />
          </svg>
          {post.scheduledLabel}
        </span>

        <span
          className={
            post.isPast
              ? "font-medium text-rose-500 dark:text-rose-400"
              : "font-medium text-zinc-600 dark:text-zinc-300"
          }
        >
          {post.timeLabel}
        </span>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/5">
        <div
          className="h-full rounded-full bg-zinc-900/80 dark:bg-white/70"
          style={{ width: `${Math.min(100, (post.content.length / MAX_POST_LENGTH) * 100)}%` }}
        />
      </div>
    </article>
  );
}

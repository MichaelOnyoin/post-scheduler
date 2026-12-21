"use client";

const TABS = [
  { value: "all" as const, label: "All posts" },
  { value: "scheduled" as const, label: "Scheduled" },
  { value: "posted" as const, label: "History" },
];

/**
 * Presentational tab strip. The queue is a single server-rendered board, so the
 * tabs only switch highlight state; the board itself does the column filtering.
 */
export default function QueueTabs() {
  return (
    <div
      role="presentation"
      className="flex items-center gap-1 overflow-x-auto border-b border-zinc-200/80 px-5 py-2.5 dark:border-white/10"
    >
      {TABS.map((tab, index) => (
        <span
          key={tab.value}
          aria-current={index === 0 ? "page" : undefined}
          className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${
            index === 0
              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          {tab.label}
        </span>
      ))}
      <span className="ml-auto hidden text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
        Updates on every request
      </span>
    </div>
  );
}

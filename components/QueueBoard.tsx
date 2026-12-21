"use client";

import { use, useState } from "react";
import PostElement from "./PostElement";
import { EmptyColumn } from "./QueueSkeleton";
import { STATUS_DOT, STATUS_LABELS, type PostStatus } from "@/lib/utils";

const ORDER: PostStatus[] = ["scheduled", "draft", "posted"];

const EMPTY_COPY: Record<PostStatus, { title: string; hint: string }> = {
  scheduled: {
    title: "Nothing queued yet",
    hint: "Compose a post on the left and give it a time.",
  },
  draft: {
    title: "No drafts",
    hint: "Drafts you save will wait here.",
  },
  posted: {
    title: "No posts yet",
    hint: "Published posts will land here.",
  },
};

type Groups = Record<PostStatus, EnrichedPost[]>;

export default function QueueBoard({
  groupsPromise,
}: {
  groupsPromise: Promise<Groups>;
}) {
  const groups = use(groupsPromise);
  const [filter, setFilter] = useState<PostStatus | "all">("all");

  const total = groups.scheduled.length + groups.draft.length + groups.posted.length;
  const columns = filter === "all" ? ORDER : ORDER.filter((status) => status === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{total}</span>{" "}
          {total === 1 ? "post" : "posts"} in the queue
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
            All
          </FilterChip>
          {ORDER.map((status) => (
            <FilterChip
              key={status}
              active={filter === status}
              onClick={() => setFilter(status)}
            >
              {STATUS_LABELS[status]}
              <span className="ml-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                {groups[status].length}
              </span>
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {columns.map((status) => {
          const posts = groups[status];
          return (
            <section key={status} className="flex flex-col gap-2.5">
              <header className="flex items-center gap-2 px-1">
                <span className={`size-1.5 rounded-full ${STATUS_DOT[status]}`} />
                <h3 className="text-xs font-semibold tracking-wide text-zinc-600 uppercase dark:text-zinc-300">
                  {STATUS_LABELS[status]}
                </h3>
                <span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-white/5 dark:text-zinc-300">
                  {posts.length}
                </span>
              </header>

              {posts.length === 0 ? (
                <EmptyColumn {...EMPTY_COPY[status]} />
              ) : (
                <div className="space-y-2.5">
                  {posts.map((post) => (
                    <PostElement key={post._id} post={post} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3 py-1 text-xs font-medium ring-1 transition ${
        active
          ? "bg-zinc-900 text-white ring-zinc-900 dark:bg-white dark:text-zinc-900 dark:ring-white"
          : "bg-white text-zinc-600 ring-zinc-200 hover:bg-zinc-50 dark:bg-transparent dark:text-zinc-300 dark:ring-white/10 dark:hover:bg-white/5"
      }`}
    >
      {children}
    </button>
  );
}

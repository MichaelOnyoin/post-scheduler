/**
 * Shared helpers that are safe to import from both Server and Client Components.
 *
 * Nothing here reads the clock at module scope: `Date` is only touched when a
 * function is *called* with an explicit timestamp, so importing this module
 * never trips the "unstable value" prerender checks.
 */

export const MAX_POST_LENGTH = 280;

export type PostStatus = "scheduled" | "draft" | "posted";

/**
 * Converts an epoch timestamp into the `YYYY-MM-DDTHH:mm` string that
 * `<input type="datetime-local">` expects, using the *local* wall clock of the
 * runtime that calls it. Pass `now` from state/effect/handler — never read it
 * during render.
 */
export function toDatetimeLocalValue(timestamp: number): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  // Subtract the offset so toISOString() reports wall-clock time instead of UTC.
  const local = new Date(timestamp - new Date(timestamp).getTimezoneOffset() * 60_000);
  return (
    `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}` +
    `T${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())}`
  );
}

/**
 * Human friendly "Sat, Dec 21, 03:34 PM" label for a `datetime-local` value.
 * Interpreted in the caller's local time zone.
 */
export function formatScheduledLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Relative countdown such as "in 3h 12m" / "2m ago".
 * Deterministic for a given `nowMs`, which keeps it safe to render with a
 * timestamp computed in an effect.
 */
export function formatRelativeTime(targetIso: string, nowMs: number): string {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) return "";

  const diffMinutes = Math.round((target - nowMs) / 60_000);
  const isPast = diffMinutes <= 0;
  const abs = Math.abs(diffMinutes);

  const days = Math.floor(abs / 1_440);
  const hours = Math.floor((abs % 1_440) / 60);
  const minutes = abs % 60;

  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes || parts.length === 0) parts.push(`${minutes}m`);

  return isPast ? `${parts.join(" ")} ago` : `in ${parts.join(" ")}`;
}

/** Groups posts (or anything post-shaped) into the queue's three columns. */
export function groupPosts<T extends Pick<Post, "status">>(
  posts: T[],
): Record<PostStatus, T[]> {
  return {
    scheduled: posts.filter((post) => post.status === "scheduled"),
    draft: posts.filter((post) => post.status === "draft"),
    posted: posts.filter((post) => post.status === "posted"),
  };
}

export const STATUS_LABELS: Record<PostStatus, string> = {
  scheduled: "Scheduled",
  draft: "Drafts",
  posted: "Posted",
};

export const STATUS_DOT: Record<PostStatus, string> = {
  scheduled: "bg-emerald-500",
  draft: "bg-amber-500",
  posted: "bg-zinc-400",
};

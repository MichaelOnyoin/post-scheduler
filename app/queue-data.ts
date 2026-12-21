import { connection } from 'next/server';
import { getPosts } from "@/lib/posts";
import { formatRelativeTime, groupPosts } from "@/lib/utils";


/** Precomputes every label so the Client Component never formats a date. */
export function enrichPosts(posts: Post[], nowMs: number): EnrichedPost[] {
  return posts.map((post) => {
    const scheduledAt = new Date(post.scheduledFor).getTime();
    const valid = !Number.isNaN(scheduledAt);
    

    return {
      ...post,
      scheduledLabel: valid
        ? new Date(scheduledAt).toLocaleString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Unscheduled",
      timeLabel: valid ? formatRelativeTime(post.scheduledFor, nowMs) : "",
      isPast: valid && scheduledAt <= nowMs,
    };
  });
}

/**
 * Reads the queue + the current time, then sorts the posts into the
 * Scheduled / Drafts / Posted columns.
 *
 * This runs on the server per request, so it is the single place the clock is
 * read for the queue — the Client Component just renders what it is given.
 */
export async function getQueueGroups(): Promise<
  Record<PostStatus, EnrichedPost[]>
> {
  //const now = new Date();
  await connection();
  // return groupPosts(enrichPosts(getPosts(), Date.now()));
  return groupPosts(enrichPosts(getPosts(), Date.now()));
}



// Solution 2: Use connection() (recommended for request-time rendering)
// If the result must use the actual current time on every request, use Next.js's connection():


// js
// import { connection } from 'next/server';

// await connection();

// return groupPosts(enrichPosts(getPosts(), Date.now()));

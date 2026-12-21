import { connection } from 'next/server';
import { getPosts } from "@/lib/posts";
import { formatRelativeTime, groupPosts } from "@/lib/utils";
import Zernio from "@zernio/node";

// Keep your existing imports for connection, formatRelativeTime, and groupPosts.
const zernio = new Zernio();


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
  await connection();

  const accountId = process.env.ZERNIO_TWITTER_ACCOUNT_ID;
  if (!accountId) {
    throw new Error("ZERNIO_TWITTER_ACCOUNT_ID is not set in .env.local");
  }

  const posts: Post[] = [];

  // The SDK's *All method handles pagination.
  for await (const post of zernio.v2.posts.listPostsAll({
    query: { accountId },
  })) {
    const status: PostStatus | null =
      post.status === "scheduled" || post.status === "publishing"
        ? "scheduled"
        : post.status === "draft" || post.status === "pending_approval"
          ? "draft"
          : post.status === "published"
            ? "posted"
            : null;

    // The current UI has no categories for failed, partial, or cancelled posts.
    if (!status) continue;

    posts.push({
      _id: post.id,
      content: post.content ?? "(Post content unavailable)",
      scheduledFor: post.scheduledFor ?? "",
      status,
    });
  }

  // Keep the soonest scheduled posts first; unscheduled items go last.
  posts.sort((a, b) => {
    const aTime = Date.parse(a.scheduledFor);
    const bTime = Date.parse(b.scheduledFor);
    return (
      (Number.isNaN(aTime) ? Infinity : aTime) -
      (Number.isNaN(bTime) ? Infinity : bTime)
    );
  });

  return groupPosts(enrichPosts(posts, Date.now()));
}



// Solution 2: Use connection() (recommended for request-time rendering)
// If the result must use the actual current time on every request, use Next.js's connection():


// js
// import { connection } from 'next/server';

// await connection();

// return groupPosts(enrichPosts(getPosts(), Date.now()));

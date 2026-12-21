/**
 * In-memory post store, used as a stand-in until a database is wired up.
 *
 * Kept on `globalThis` so `next dev`'s hot reload does not reset the queue.
 * Replace the body of these helpers with real persistence when you are ready.
 */

const seedPosts: Post[] = [];

type Store = { posts: Post[] };

const globalStore = globalThis as typeof globalThis & {
  __postSchedulerStore?: Store;
};

const store: Store = (globalStore.__postSchedulerStore ??= { posts: [...seedPosts] });

export function getPosts(): Post[] {
  return [...store.posts].sort((a, b) => {
    const left = new Date(a.scheduledFor).getTime();
    const right = new Date(b.scheduledFor).getTime();
    return left - right;
  });
}

export type CreatePostInput = Pick<Post, "content" | "scheduledFor">;

function createId(): string {
  // Node's randomUUID is patched by Next's dev validator, so build the id from
  // `crypto.getRandomValues` instead (also available unchanged in the browser).
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createPost({ content, scheduledFor }: CreatePostInput): Post {
  const post: Post = {
    _id: createId(),
    content,
    scheduledFor,
    status: "scheduled",
  };

  store.posts = [...store.posts, post];
  return post;
}

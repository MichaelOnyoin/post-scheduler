import { Suspense } from "react";
import { getQueueGroups } from "@/app/queue-data";
import QueueBoard from "@/components/QueueBoard";
import { SkeletonColumn } from "@/components/QueueSkeleton";

/**
 * Client boundary for the queue.
 *
 * `instant = true` opts this segment into instant-navigation validation, so the
 * `<Suspense>` that `QueueList` throws inside this segment is what counts — a
 * boundary in the parent page would be skipped for navigations between pages
 * beneath a shared layout. The queue re-renders on every request (it reads the
 * clock) while the static shell paints instantly.
 */
export const instant = true;

export default function QueueList() {
  const groupsPromise = getQueueGroups();

  return (
    <Suspense
      fallback={
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SkeletonColumn />
          <SkeletonColumn />
          <SkeletonColumn />
        </div>
      }
    >
      <QueueBoard groupsPromise={groupsPromise} />
    </Suspense>
  );
}

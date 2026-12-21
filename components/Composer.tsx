"use client";

import { Suspense, useActionState } from "react";
import { schedulePostAction } from "@/app/actions";
import ComposerForm from "./ComposerForm";

/**
 * Client boundary for the composer.
 *
 * The form reads the clock once (in an effect, to default the schedule to
 * "in one hour"). It sits inside a `<Suspense>` boundary so that the read is
 * guaranteed to happen after the static shell is produced, whichever stage
 * the page is being rendered for — that is the fix for the
 * "unstable value `new Date()` in a Client Component" error.
 */
export default function Composer() {
  const [scheduleState, scheduleAction, isScheduling] = useActionState(
    schedulePostAction,
    null,
  );

  return (
    <section className="rounded-2xl border border-zinc-200/80 bg-white/70 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
      <div className="border-b border-zinc-200/80 px-5 py-3.5 dark:border-white/10">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Compose a post
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Write it yourself or let Gemini draft it, then pick a slot.
        </p>
      </div>

      <div className="p-5">
        <Suspense fallback={<ComposerSkeleton />}>
          <ComposerForm
            scheduleAction={scheduleAction}
            isScheduling={isScheduling}
            scheduleState={scheduleState}
          />
        </Suspense>
      </div>
    </section>
  );
}

function ComposerSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className="h-8 w-56 animate-pulse rounded-full bg-zinc-100 dark:bg-white/5" />
      <div className="h-40 animate-pulse rounded-xl bg-zinc-100 dark:bg-white/5" />
      <div className="h-10 animate-pulse rounded-xl bg-zinc-100 dark:bg-white/5" />
      <div className="h-10 animate-pulse rounded-xl bg-zinc-100 dark:bg-white/5" />
    </div>
  );
}

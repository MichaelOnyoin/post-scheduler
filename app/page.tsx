import Avatar from "@/components/Avatar";
import Composer from "@/components/Composer";
import QueueTabs from "@/components/QueueTabs";
import QueueList from "@/components/QueueList";

/**
 * Server Component shell for the page.
 *
 * Everything that reads the clock (`Date.now()`, `new Date()`) lives inside a
 * Client Component under the `<Suspense>` boundaries below, which is what the
 * instant-navigation validator asks for:
 *
 *   - The `<Suspense>` that `QueueList` throws lives inside the `instant = true`
 *     segment, so it counts during navigation validation as well as page loads.
 *   - The composer sits behind an explicit `<Suspense>` here so its default
 *     schedule ("now") can be read after hydration instead of at prerender.
 */
export default async function Home() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-6 rounded-2xl border border-zinc-200/80 bg-white/70 p-6 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-900/60">
        <div className="flex items-center gap-4">
          <Avatar className="shadow-md shadow-sky-500/20" />
          <div>
            <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              Post Scheduler
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Good to see you, Michael
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Queue posts with AI or by hand, then let the scheduler do the rest.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
            Scheduler idle
          </span>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Timezone: Africa/Nairobi</p>
        </div>
      </header>

      <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <Composer />

        <section className="rounded-2xl border border-zinc-200/80 bg-white/70 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <QueueTabs />
          <div className="p-5">
            <QueueList />
          </div>
        </section>
      </div>
    </div>
  );
}

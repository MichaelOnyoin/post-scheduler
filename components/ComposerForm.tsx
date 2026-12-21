"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { generatePostAction } from "@/app/actions";
import { formatScheduledLabel, MAX_POST_LENGTH } from "@/lib/utils";

const ONE_HOUR_MS = 60 * 60 * 1000;

const QUICK_OFFSETS = [
  { label: "+15m", minutes: 15 },
  { label: "+1h", minutes: 60 },
  { label: "+3h", minutes: 180 },
  { label: "Tomorrow 9am", minutes: 24 * 60 },
] as const;

/**
 * Converts a local epoch timestamp into a `datetime-local` value.
 * Only ever called from effects and event handlers, never during render.
 */
function toDatetimeLocalValue(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

type Props = {
  scheduleAction: (formData: FormData) => void;
  isScheduling: boolean;
  scheduleState: ScheduleState | null;
};

export default function ComposerForm({ scheduleAction, isScheduling, scheduleState }: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<"write" | "ai">("write");
  const [content, setContent] = useState("");
  const [schedule, setSchedule] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // The clock is read here, after mount, because `<Suspense>` above this
  // component means a read before hydration can never block the static shell.
  useEffect(() => {
    setSchedule(toDatetimeLocalValue(Date.now() + ONE_HOUR_MS));
  }, []);

  const [generateState, generateAction, isGenerating] = useActionState(
    generatePostAction,
    null,
  );

  // Adopt a generated draft. `generateState` only changes in response to the
  // form submission, so this is an event-driven reset rather than derivation.
  useEffect(() => {
    if (!generateState?.success) return;
    setContent(generateState.message);
    setMode("write");
    textareaRef.current?.focus();
  }, [generateState]);

  // Clear the editor once the queue accepted the post.
  useEffect(() => {
    if (!scheduleState?.success) return;
    setContent("");
  }, [scheduleState]);

  function bumpSchedule(minutes: number) {
    setSchedule(toDatetimeLocalValue(Date.now() + minutes * 60_000));
  }

  async function handleDraft() {
    const text = content.trim();
    if (!text) {
      setNotice("Write something first, then save it as a draft.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Draft copied to your clipboard.");
    } catch {
      setNotice("Draft kept in the editor — clipboard is unavailable here.");
    }
  }

  const remaining = MAX_POST_LENGTH - content.length;
  const isOverLimit = remaining < 0;
  const accent =
    remaining < 0
      ? "text-rose-500"
      : remaining < 40
        ? "text-amber-500"
        : "text-emerald-500";
  const circumference = 2 * Math.PI * 9;
  const dash =
    circumference * Math.min(1, Math.max(0, content.length / MAX_POST_LENGTH));

  return (
    <div className="space-y-4">
      <ModeSwitch value={mode} onChange={setMode} />

      {mode === "ai" && (
        <form action={generateAction} className="space-y-3">
          <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/60 p-3 dark:border-indigo-400/20 dark:bg-indigo-500/10">
            <label
              htmlFor="prompt"
              className="text-xs font-medium text-indigo-700 dark:text-indigo-300"
            >
              What is the post about?
            </label>
            <textarea
              id="prompt"
              name="prompt"
              rows={3}
              required
              defaultValue={generateState?.prompt ?? ""}
              placeholder="e.g. Launching our new analytics dashboard for small teams"
              className="mt-1.5 w-full resize-none rounded-lg border border-indigo-200/80 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/30 dark:border-indigo-400/20 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setMode("write")}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Spinner /> Generating…
                </>
              ) : (
                "Generate draft"
              )}
            </button>
          </div>
        </form>
      )}

      <form action={scheduleAction} className="space-y-3">
        <div className="rounded-xl border border-zinc-200/80 bg-white focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-400/20 dark:border-white/10 dark:bg-zinc-950/40">
          <textarea
            ref={textareaRef}
            name="content"
            rows={6}
            maxLength={MAX_POST_LENGTH * 2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="What's happening?"
            className="w-full resize-none rounded-t-xl bg-transparent px-3.5 pt-3 text-sm leading-relaxed text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
          />
          <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 px-3 py-2 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Characters</span>
              <span className={`font-mono font-semibold ${accent}`}>{content.length}</span>
              <span className="text-zinc-300 dark:text-zinc-600">/</span>
              <span className="font-mono">{MAX_POST_LENGTH}</span>
            </div>

            <svg viewBox="0 0 22 22" className={`size-5 ${accent}`} aria-hidden="true">
              <circle
                cx="11"
                cy="11"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                opacity="0.15"
              />
              <circle
                cx="11"
                cy="11"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={`${dash} ${circumference}`}
                transform="rotate(-90 11 11)"
              />
            </svg>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="scheduledFor"
            className="text-xs font-medium text-zinc-600 dark:text-zinc-300"
          >
            Schedule for
          </label>
          <input
            id="scheduledFor"
            name="scheduledFor"
            type="datetime-local"
            value={schedule}
            onChange={(event) => setSchedule(event.target.value)}
            required
            className="w-full rounded-lg border border-zinc-200/80 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-white/10 dark:bg-zinc-950/40 dark:text-zinc-100"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_OFFSETS.map((offset) => (
              <button
                key={offset.label}
                type="button"
                onClick={() => bumpSchedule(offset.minutes)}
                className="rounded-full border border-zinc-200/80 px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
              >
                {offset.label}
              </button>
            ))}
            {schedule && (
              <span className="ml-auto text-[11px] text-zinc-500 dark:text-zinc-400">
                {formatScheduledLabel(schedule)}
              </span>
            )}
          </div>
        </div>

        {notice && <Status tone="ok">{notice}</Status>}

        {scheduleState && (
          <Status tone={scheduleState.success ? "ok" : "error"}>
            {scheduleState.message}
          </Status>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleDraft}
            className="rounded-lg border border-zinc-200/80 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-200 dark:hover:bg-white/5"
          >
            Save draft
          </button>

          <button
            type="submit"
            disabled={isScheduling || isOverLimit || !content.trim() || !schedule}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {isScheduling ? (
              <>
                <Spinner /> Scheduling…
              </>
            ) : (
              "Add to queue"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function ModeSwitch({
  value,
  onChange,
}: {
  value: "write" | "ai";
  onChange: (next: "write" | "ai") => void;
}) {
  const base = "rounded-full px-3 py-1 transition";
  const active = "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white";
  const idle = "text-zinc-500 dark:text-zinc-400";

  return (
    <div className="inline-flex rounded-full bg-zinc-100 p-1 text-xs font-medium dark:bg-white/5">
      <button
        type="button"
        onClick={() => onChange("write")}
        className={`${base} ${value === "write" ? active : idle}`}
      >
        Write
      </button>
      <button
        type="button"
        onClick={() => onChange("ai")}
        className={`${base} ${value === "ai" ? active : idle}`}
      >
        Generate with AI ✨
      </button>
    </div>
  );
}

function Status({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p
      role="status"
      className={`rounded-lg px-3 py-2 text-xs ${
        tone === "ok"
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
      }`}
    >
      {children}
    </p>
  );
}

function Spinner() {
  return (
    <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
  );
}

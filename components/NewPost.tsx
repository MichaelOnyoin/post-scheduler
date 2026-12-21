"use client";

import { useActionState } from "react";
import { generatePostAction } from "@/app/actions";
import { MAX_POST_LENGTH } from "@/lib/utils";

/**
 * Standalone AI prompt form. The composer embeds its own inline version; this
 * component is kept for reuse elsewhere. It is fully deferred (no clock reads)
 * and only calls an async Server Action, so it never trips prerender checks.
 */
export default function NewPost() {
  const [state, action, isPending] = useActionState(generatePostAction, null);

  return (
    <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
      <div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Generate with AI
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Describe the idea and Gemini drafts a post under {MAX_POST_LENGTH} characters.
        </p>
      </div>

      <form action={action} className="space-y-3">
        <textarea
          name="prompt"
          rows={3}
          required
          defaultValue={state?.prompt ?? ""}
          placeholder="Enter a topic or prompt…"
          className="w-full resize-none rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-white/10 dark:bg-zinc-950/40 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Generating…" : "Generate post"}
        </button>
      </form>

      {state && (
        <p
          role="status"
          className={`rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
            state.success
              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200"
              : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}

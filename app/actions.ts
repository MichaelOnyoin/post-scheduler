/**
 * Server Actions for generating a post with Gemini and putting it on the queue.
 *
 * Notes:
 * - Both actions are async, so the browser never runs them during prerender.
 * - `Date.now()` is read inside the action (request time) and passed along as a
 *   plain number, so no Client Component has to read the clock to render.
 */

"use server";

import { revalidatePath } from "next/cache";
import { GoogleGenAI } from "@google/genai";
import { createPost } from "@/lib/posts";
import { MAX_POST_LENGTH } from "@/lib/utils";
import Zernio, { ZernioV2Error } from "@zernio/node";

const zernio = new Zernio();

const MODEL = "gemini-3.1-flash-lite";

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in .env.local");
  }
  cachedClient ??= new GoogleGenAI({ apiKey });
  return cachedClient;
}

function buildPrompt(topic: string): string {
  return `You are a social media post generator, very efficient in generating engaging posts for Twitter (X). Given a topic, generate a creative and engaging post that captures attention and encourages interaction. This posts will always be within the character limit of X (Twitter) which is ${MAX_POST_LENGTH} characters, which includes any hashtags or mentions, spaces, punctuation, and emojis.

Reply with the post text only — no quotes, no preamble, no explanations.

Here is the instruction from the user:
"${topic}"`;
}

export async function generatePostAction(
  previous: GenerateState | null,
  formData: FormData,
): Promise<GenerateState> {
  const prompt = String(formData.get("prompt") ?? "").trim();

  if (!prompt) {
    return { success: false, message: "Describe what the post should be about.", prompt };
  }

  try {
    const response = await getClient().models.generateContent({
      model: MODEL,
      contents: buildPrompt(prompt),
    });

    const text = response.text?.trim();
    if (!text) {
      return { success: false, message: "Gemini returned an empty post. Try again.", prompt };
    }

    return { success: true, message: text.slice(0, MAX_POST_LENGTH), prompt };
  } catch (error) {
    console.error("generatePostAction failed", error);
    return { success: false, message: "Could not reach Gemini. Please try again.", prompt };
  }
}

export async function schedulePostAction(
  previous: ScheduleState | null,
  formData: FormData,
): Promise<ScheduleState> {
  const content = String(formData.get("content") ?? "").trim();
  const scheduledFor = String(formData.get("scheduledFor") ?? "");
  const fallback = { content, scheduledFor };

  if (!content) {
    return { success: false, message: "Write something before scheduling.", ...fallback };
  }
  if (content.length > MAX_POST_LENGTH) {
    return {
      success: false,
      message: `Posts are limited to ${MAX_POST_LENGTH} characters.`,
      ...fallback,
    };
  }

  const when = new Date(scheduledFor);
  if (Number.isNaN(when.getTime())) {
    return { success: false, message: "Pick a date and time.", ...fallback };
  }
  if (when.getTime() <= Date.now()) {
    return { success: false, message: "Pick a time in the future.", ...fallback };
  }

  const accountId = process.env.ZERNIO_TWITTER_ACCOUNT_ID;
  const youtubeAccountId = process.env.YOUTUBE_ACCOUNT_ID;
if (!accountId) {
  return {
    success: false,
    message: "ZERNIO_TWITTER_ACCOUNT_ID is not configured.",
    ...fallback,
  };
}

try {
  const post = await zernio.v2.posts.createPost({
    body: {
      content,
      platforms: [
        { platform: "twitter", accountId },
       // { platform: "youtube", accountId: process.env.YOUTUBE_ACCOUNT_ID }

      ],
      scheduledFor: when.toISOString(),
    },
  });

  revalidatePath("/");

  return {
    success: true,
    message: `Queued for ${when.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })}.`,
    content: "",
    scheduledFor: post.scheduledFor,
  };
} catch (error) {
  console.error("schedulePostAction failed", error);

  return {
    success: false,
    message:
      error instanceof ZernioV2Error
        ? `Zernio rejected the post (${error.code}).`
        : "Could not reach Zernio. Please try again.",
    ...fallback,
  };
}
}

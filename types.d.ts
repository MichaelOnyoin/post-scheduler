type PostStatus = "scheduled" | "draft" | "posted";

interface Post {
    _id: string;
    content: string;
    /** ISO timestamp (UTC) of when the post should go out. */
    scheduledFor: string;
    status: PostStatus;
}

/** State returned by the `generatePostAction` Server Action. */
interface GenerateState {
    success: boolean;
    message: string;
    /** The prompt that produced `message`, echoed back for convenience. */
    prompt: string;
}

/** State returned by the `schedulePostAction` Server Action. */
interface ScheduleState {
    success: boolean;
    message: string;
    content: string;
    scheduledFor: string;
}

/** A queued post plus its preformatted, hydration-stable display strings. */
interface EnrichedPost extends Post {
    scheduledLabel: string;
    timeLabel: string;
    isPast: boolean;
}

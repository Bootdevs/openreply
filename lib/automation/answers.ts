import { z } from "zod";

/**
 * ManyChat-style answer buttons: a question sent right after the link, whose
 * buttons each tag the person and send their own reply. Stored on the
 * campaign as `Automation.answerButtons` (JSON).
 */

// Instagram button titles are capped at 20 characters; a button template
// holds at most 3 buttons.
export const MAX_ANSWER_BUTTONS = 3;
export const ANSWER_LABEL_MAX = 20;

export const answerButtonSchema = z.object({
  label: z.string().trim().min(1).max(ANSWER_LABEL_MAX),
  reply: z.string().trim().min(1).max(1000),
  // Empty means "don't tag".
  tag: z.string().trim().max(50).optional().default(""),
});

export const answerButtonsSchema = z
  .array(answerButtonSchema)
  .max(MAX_ANSWER_BUTTONS);

export type AnswerButton = z.infer<typeof answerButtonSchema>;

/** Tag added when the follow reminder goes out, so it is only sent once. */
export const FOLLOW_REMINDED_TAG = "follow-reminded";

/**
 * Read the stored JSON defensively: a malformed value yields no buttons rather
 * than a crash in the worker.
 */
export function parseAnswerButtons(value: unknown): AnswerButton[] {
  const parsed = answerButtonsSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
}

/** The distinct, non-empty tags the campaign's answers can set. */
export function answerTags(buttons: AnswerButton[]): string[] {
  return [...new Set(buttons.map((b) => b.tag).filter(Boolean))];
}

const ANSWER_PREFIX = "answer:";

export function buildAnswerPayload(automationId: string, index: number) {
  return `${ANSWER_PREFIX}${automationId}:${index}`;
}

/** Parse `answer:<automationId>:<index>`; null when the payload is not one. */
export function parseAnswerPayload(
  payload: string
): { automationId: string; index: number } | null {
  if (!payload.startsWith(ANSWER_PREFIX)) return null;
  const [automationId, rawIndex, ...rest] = payload
    .slice(ANSWER_PREFIX.length)
    .split(":");
  if (!automationId || rest.length > 0 || !/^\d+$/.test(rawIndex ?? "")) {
    return null;
  }
  const index = Number(rawIndex);
  if (index >= MAX_ANSWER_BUTTONS) return null;
  return { automationId, index };
}

/**
 * The answer the follow prompt's second button runs, or null when the second
 * button is off or points at an answer that no longer exists.
 */
export function followPromptAltAnswer(automation: {
  followPromptAltButtonLabel: string | null;
  followPromptAltAnswerIndex: number | null;
  answerButtons: unknown;
}): { label: string; index: number } | null {
  const label = automation.followPromptAltButtonLabel?.trim();
  const index = automation.followPromptAltAnswerIndex;
  if (!label || index === null || index === undefined) return null;
  const buttons = parseAnswerButtons(automation.answerButtons);
  if (!buttons[index]) return null;
  return { label: label.slice(0, ANSWER_LABEL_MAX), index };
}

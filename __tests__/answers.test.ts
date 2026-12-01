import { describe, expect, it } from "vitest";
import {
  answerTags,
  buildAnswerPayload,
  followPromptAltAnswer,
  parseAnswerButtons,
  parseAnswerPayload,
} from "../lib/automation/answers";

const buttons = [
  { label: "Yes, something new", reply: "Love that. Book a call", tag: "new-build" },
  { label: "Yes, fix mine", reply: "Got you. Book a call", tag: "refine" },
  { label: "Not right now", reply: "No stress", tag: "freebie-only" },
];

describe("answer buttons", () => {
  it("round-trips the postback payload", () => {
    const payload = buildAnswerPayload("cmabc123", 2);
    expect(payload).toBe("answer:cmabc123:2");
    expect(parseAnswerPayload(payload)).toEqual({ automationId: "cmabc123", index: 2 });
  });

  it("rejects payloads that are not answers or are malformed", () => {
    for (const payload of [
      "reveal:cmabc123",
      "followcheck:cmabc123:open",
      "answer:",
      "answer:cmabc123",
      "answer:cmabc123:x",
      "answer:cmabc123:3",
      "answer:cmabc123:1:extra",
      "answer::1",
    ]) {
      expect(parseAnswerPayload(payload), payload).toBeNull();
    }
  });

  it("reads stored JSON defensively", () => {
    expect(parseAnswerButtons(buttons)).toHaveLength(3);
    expect(parseAnswerButtons(null)).toEqual([]);
    expect(parseAnswerButtons("nope")).toEqual([]);
    expect(parseAnswerButtons([{ label: "", reply: "x" }])).toEqual([]);
    expect(parseAnswerButtons([...buttons, buttons[0]])).toEqual([]);
    // A missing tag reads as "no tag".
    expect(parseAnswerButtons([{ label: "A", reply: "B" }])).toEqual([
      { label: "A", reply: "B", tag: "" },
    ]);
  });

  it("lists distinct non-empty tags", () => {
    expect(
      answerTags(parseAnswerButtons([...buttons.slice(0, 2), { label: "C", reply: "D", tag: "" }]))
    ).toEqual(["new-build", "refine"]);
  });

  it("resolves the follow prompt's second button only when it points at a real answer", () => {
    const base = { answerButtons: buttons, followPromptAltAnswerIndex: 0 };
    expect(
      followPromptAltAnswer({ ...base, followPromptAltButtonLabel: "Build one for me" })
    ).toEqual({ label: "Build one for me", index: 0 });
    expect(followPromptAltAnswer({ ...base, followPromptAltButtonLabel: "  " })).toBeNull();
    expect(
      followPromptAltAnswer({
        ...base,
        followPromptAltButtonLabel: "Build one for me",
        followPromptAltAnswerIndex: null,
      })
    ).toBeNull();
    expect(
      followPromptAltAnswer({
        answerButtons: buttons.slice(0, 1),
        followPromptAltButtonLabel: "Build one for me",
        followPromptAltAnswerIndex: 2,
      })
    ).toBeNull();
  });
});

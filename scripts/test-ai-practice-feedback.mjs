import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseAiFeedback,
  parseAnswerFeedback,
} from "../lib/ai-practice-feedback.ts";
import {
  isSignedFollowUp,
  signFollowUp,
} from "../lib/ai-practice-follow-up.ts";

const feedback = {
  strengths: " You recognized that threads share memory. ",
  improvement: " Explain what each thread keeps private. ",
  followUp:
    " What happens to the other threads if one thread changes a shared object? ",
};

test("AI practice trims the three learner-facing feedback fields", () => {
  assert.deepEqual(parseAiFeedback({ ...feedback, extra: "ignored" }), {
    strengths: feedback.strengths.trim(),
    improvement: feedback.improvement.trim(),
    followUp: feedback.followUp.trim(),
  });
});

test("AI practice rejects missing, oversized, and multiple follow-up fields", () => {
  assert.equal(parseAiFeedback(null), null);
  assert.equal(parseAiFeedback({ ...feedback, strengths: " " }), null);
  assert.equal(
    parseAiFeedback({ ...feedback, improvement: "x".repeat(601) }),
    null,
  );
  assert.equal(
    parseAiFeedback({ ...feedback, followUp: "An instruction." }),
    null,
  );
  assert.equal(
    parseAiFeedback({ ...feedback, followUp: "What changed? Why?" }),
    null,
  );
});

test("the second round returns feedback fields without another question", () => {
  assert.deepEqual(parseAnswerFeedback(feedback), {
    strengths: feedback.strengths.trim(),
    improvement: feedback.improvement.trim(),
  });
  assert.equal(parseAnswerFeedback({ strengths: "Okay" }), null);
});

test("a follow-up proof binds the question, original answer, and generated prompt", () => {
  const fields = [
    "os/process-and-thread",
    "They share memory.",
    "What do they keep private?",
    "test-key",
  ];
  const proof = signFollowUp(...fields);
  assert.ok(isSignedFollowUp(proof, ...fields));
  assert.equal(isSignedFollowUp("invalid", ...fields), false);
  for (const [index, original] of fields.entries()) {
    const changed = fields.with(index, original + " changed");
    assert.equal(isSignedFollowUp(proof, ...changed), false);
  }
});

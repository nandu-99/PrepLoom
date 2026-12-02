import { createHmac, timingSafeEqual } from "node:crypto";

export function signFollowUp(
  questionId: string,
  answer: string,
  followUp: string,
  secret: string,
) {
  return createHmac("sha256", secret)
    .update(
      JSON.stringify([
        "preploom-ai-follow-up-v1",
        questionId,
        answer,
        followUp,
      ]),
    )
    .digest("hex");
}

export function isSignedFollowUp(
  proof: string,
  questionId: string,
  answer: string,
  followUp: string,
  secret: string,
) {
  if (!/^[a-f0-9]{64}$/.test(proof)) return false;
  const expected = signFollowUp(questionId, answer, followUp, secret);
  return timingSafeEqual(
    Buffer.from(proof, "hex"),
    Buffer.from(expected, "hex"),
  );
}

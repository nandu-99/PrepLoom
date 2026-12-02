export const maxAnswerLength = 1_200;
export const maxFollowUpLength = 320;

export type AnswerFeedback = {
  strengths: string;
  improvement: string;
};

export type AiFeedback = AnswerFeedback & { followUp: string };

export type FollowUpContext = {
  originalAnswer: string;
  question: string;
  proof: string;
};

export function parseAnswerFeedback(value: unknown): AnswerFeedback | null {
  if (!value || typeof value !== "object") return null;
  const { strengths, improvement } = value as Partial<
    Record<keyof AnswerFeedback, unknown>
  >;
  if (
    typeof strengths !== "string" ||
    typeof improvement !== "string" ||
    !strengths.trim() ||
    strengths.length > 600 ||
    !improvement.trim() ||
    improvement.length > 600
  )
    return null;

  return { strengths: strengths.trim(), improvement: improvement.trim() };
}

export function parseAiFeedback(value: unknown): AiFeedback | null {
  const feedback = parseAnswerFeedback(value);
  if (!feedback) return null;
  const { followUp } = value as { followUp?: unknown };
  if (
    typeof followUp !== "string" ||
    !/^[^?]+\?$/.test(followUp.trim()) ||
    followUp.length > maxFollowUpLength
  )
    return null;

  return { ...feedback, followUp: followUp.trim() };
}

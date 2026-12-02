"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Select } from "@base-ui/react/select";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import {
  maxAnswerLength,
  parseAiFeedback,
  parseAnswerFeedback,
  type AiFeedback,
  type AnswerFeedback,
  type FollowUpContext,
} from "@/lib/ai-practice-feedback";

type Question = { id: string; question: string; answer: string };
type Subject = { id: string; name: string; questions: Question[] };
type InitialFeedback = { feedback: AiFeedback; followUpProof: string };
type FollowUpState = {
  draft: string;
  result?: { answer: string; feedback: AnswerFeedback };
};
type Result = InitialFeedback & { answer: string; followUp: FollowUpState };
type FeedbackResponse = {
  feedback?: unknown;
  followUpProof?: unknown;
  message?: unknown;
};
type UpdateFollowUp = (
  proof: string,
  update: (state: FollowUpState) => FollowUpState,
) => void;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:focus-visible:ring-white/50";
const navigationButton = `inline-flex min-h-10 min-w-10 items-center justify-center gap-1 rounded-[8px] border border-black/[0.11] text-[12px] font-medium text-[#606060] transition-colors hover:bg-black/[0.04] hover:text-[#151515] disabled:opacity-40 dark:border-white/[0.12] dark:text-[#a8a8a8] dark:hover:bg-white/[0.06] dark:hover:text-white sm:px-3 ${focusRing}`;
const fieldClassName =
  "mt-2 block w-full rounded-[9px] border border-black/[0.12] bg-black/[0.02] px-3 text-[13px] outline-none transition-[border-color,background-color,box-shadow] hover:border-black/20 focus:border-black/30 focus:bg-white focus:ring-2 focus:ring-black/[0.08] dark:border-white/[0.13] dark:bg-white/[0.035] dark:hover:border-white/22 dark:focus:border-white/30 dark:focus:bg-white/[0.05] dark:focus:ring-white/[0.08]";

export function AiPractice({ subjects }: { subjects: Subject[] }) {
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const subject = subjects.find((item) => item.id === subjectId) ?? subjects[0];
  const question = subject.questions[index];

  return (
    <div className="min-w-0 rounded-[12px] border border-black/[0.09] bg-white/45 px-4 py-5 dark:border-white/[0.1] dark:bg-[#111] sm:px-5">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-black/[0.08] pb-4 dark:border-white/[0.09]">
        <div className="w-full max-w-xs sm:w-64">
          <Select.Root
            value={subjectId}
            onValueChange={(value) => {
              if (value === null || value === subjectId) return;
              setSubjectId(value);
              setIndex(0);
            }}
          >
            <Select.Label className="text-[13px] font-medium">
              Subject
            </Select.Label>
            <Select.Trigger
              className={`${fieldClassName} flex min-h-10 items-center justify-between gap-3 text-left`}
            >
              <Select.Value>{subject.name}</Select.Value>
              <Select.Icon>
                <ChevronDown
                  className="size-4 text-[#777]"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner
                sideOffset={6}
                alignItemWithTrigger={false}
                className="z-[80] outline-none"
              >
                <Select.Popup className="min-w-[var(--anchor-width)] origin-[var(--transform-origin)] rounded-[10px] border border-black/[0.12] bg-[#f7f7f5] p-1.5 font-[family-name:var(--font-geist-sans)] text-[#151515] shadow-[0_18px_50px_rgba(0,0,0,0.14)] outline-none transition-[transform,opacity] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 dark:border-white/[0.13] dark:bg-[#151515] dark:text-[#f3f3f1] dark:shadow-[0_22px_60px_rgba(0,0,0,0.5)]">
                  <Select.List>
                    {subjects.map((item) => (
                      <Select.Item
                        key={item.id}
                        value={item.id}
                        className="grid min-h-9 cursor-default grid-cols-[1fr_20px] items-center rounded-[7px] px-2.5 text-[13px] outline-none data-highlighted:bg-black/[0.06] dark:data-highlighted:bg-white/[0.08]"
                      >
                        <Select.ItemText>{item.name}</Select.ItemText>
                        <Select.ItemIndicator className="justify-self-end">
                          <Check
                            className="size-3.5"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
        </div>
        <p
          className="text-[11px] font-medium text-[#777] dark:text-[#858585] sm:pb-3"
          aria-live="polite"
        >
          Question {index + 1} of {subject.questions.length}
        </p>
      </div>
      <AnswerPractice
        key={question.id}
        question={question}
        draft={drafts[question.id] ?? ""}
        result={results[question.id]}
        onChange={(value) =>
          setDrafts((current) => ({ ...current, [question.id]: value }))
        }
        onResult={(value) =>
          setResults((current) => ({ ...current, [question.id]: value }))
        }
        onUpdateFollowUp={(proof, update) =>
          setResults((current) => {
            const entry = current[question.id];
            if (entry?.followUpProof !== proof) return current;
            return {
              ...current,
              [question.id]: { ...entry, followUp: update(entry.followUp) },
            };
          })
        }
      />
      <div className="mt-6 border-t border-black/[0.08] pt-4 dark:border-white/[0.09]">
        <div className="mx-auto grid max-w-[680px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-4">
          <button
            className={navigationButton}
            type="button"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Previous</span>
          </button>
          <nav aria-label="Questions in this subject">
            <div className="mx-auto grid w-full max-w-[27rem] grid-cols-5 gap-1.5 sm:grid-cols-10">
              {subject.questions.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Question ${position + 1}`}
                  aria-current={position === index ? "step" : undefined}
                  onClick={() => setIndex(position)}
                  className={`min-h-9 rounded-[8px] border font-[family-name:var(--font-geist-mono)] text-[11px] font-medium transition-colors ${focusRing} ${
                    position === index
                      ? "border-[#151515] bg-[#151515] text-white dark:border-[#ededed] dark:bg-[#ededed] dark:text-[#151515]"
                      : "border-black/[0.11] text-[#606060] hover:bg-black/[0.04] dark:border-white/[0.12] dark:text-[#a8a8a8] dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {position + 1}
                </button>
              ))}
            </div>
          </nav>
          <button
            className={navigationButton}
            type="button"
            disabled={index === subject.questions.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            <span className="sr-only sm:not-sr-only">Next question</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function AnswerPractice({
  question,
  draft,
  result,
  onChange,
  onResult,
  onUpdateFollowUp,
}: {
  question: Question;
  draft: string;
  result?: Result;
  onChange: (draft: string) => void;
  onResult: (result: Result) => void;
  onUpdateFollowUp: UpdateFollowUp;
}) {
  const current = result?.answer === draft.trim() ? result : undefined;

  return (
    <>
      <h2 className="mt-2 break-words text-[16px] font-semibold leading-6 tracking-[-0.025em] [overflow-wrap:anywhere] sm:text-[17px]">
        {question.question}
      </h2>
      <AnswerForm
        id="ai-practice-answer"
        questionId={question.id}
        label="Your answer"
        submitLabel="Check my answer"
        draft={draft}
        onChange={onChange}
        parseResponse={(data) => {
          const feedback = parseAiFeedback(data.feedback);
          const proof = data.followUpProof;
          return feedback &&
            typeof proof === "string" &&
            /^[a-f0-9]{64}$/.test(proof)
            ? { feedback, followUpProof: proof }
            : null;
        }}
        onResult={(answer, feedback) =>
          onResult({ answer, ...feedback, followUp: { draft: "" } })
        }
      />

      <p className="sr-only" role="status">
        {current ? "Feedback and a follow-up question are ready." : ""}
      </p>
      {current && (
        <>
          <details
            key={current.followUpProof}
            className="mt-6 rounded-[10px] border border-black/[0.08] bg-black/[0.02] px-4 dark:border-white/[0.09] dark:bg-white/[0.035]"
          >
            <summary
              className={`cursor-pointer rounded-[8px] py-3 text-[13px] font-medium ${focusRing}`}
            >
              Feedback on your first answer
            </summary>
            <div className="border-t border-black/[0.08] py-3 dark:border-white/[0.09]">
              <FeedbackDetails feedback={current.feedback} />
            </div>
          </details>
          <section
            key={`follow-up-${current.followUpProof}`}
            aria-labelledby="ai-practice-follow-up-heading"
            className="mt-5 rounded-[12px] border border-black/[0.09] p-4 dark:border-white/[0.1] sm:p-5"
          >
            <h3
              id="ai-practice-follow-up-heading"
              className="text-[13px] font-medium text-[#606060] dark:text-[#a8a8a8]"
            >
              Follow-up question
            </h3>
            <p className="mt-1 break-words text-[16px] font-semibold leading-6 [overflow-wrap:anywhere]">
              {current.feedback.followUp}
            </p>
            <AnswerForm
              id="ai-practice-follow-up-answer"
              questionId={question.id}
              label="Your follow-up answer"
              submitLabel="Check follow-up answer"
              draft={current.followUp.draft}
              followUp={{
                originalAnswer: current.answer,
                question: current.feedback.followUp,
                proof: current.followUpProof,
              }}
              onChange={(draft) =>
                onUpdateFollowUp(current.followUpProof, (state) => ({
                  ...state,
                  draft,
                }))
              }
              parseResponse={(data) => parseAnswerFeedback(data.feedback)}
              onResult={(answer, feedback) =>
                onUpdateFollowUp(current.followUpProof, (state) => ({
                  ...state,
                  result: { answer, feedback },
                }))
              }
            />
            <div aria-live="polite">
              {current.followUp.result?.answer ===
                current.followUp.draft.trim() && (
                <section
                  aria-label="Follow-up feedback"
                  className="mt-5 rounded-[10px] border border-black/[0.08] bg-black/[0.02] p-4 dark:border-white/[0.09] dark:bg-white/[0.035]"
                >
                  <FeedbackDetails
                    feedback={current.followUp.result.feedback}
                  />
                </section>
              )}
            </div>
          </section>
        </>
      )}

      <details className="mt-5 rounded-[9px] border border-black/[0.09] px-3 dark:border-white/[0.1]">
        <summary
          className={`cursor-pointer rounded-[8px] py-3 text-[12px] font-medium text-[#606060] dark:text-[#a8a8a8] ${focusRing}`}
        >
          Reveal reference answer
        </summary>
        <p className="pb-3 text-[14px] leading-7 whitespace-pre-line text-[#383838] dark:text-[#c9c9c9] sm:text-[15px]">
          {question.answer}
        </p>
      </details>
    </>
  );
}

function FeedbackDetails({ feedback }: { feedback: AnswerFeedback }) {
  return (
    <dl className="space-y-3 break-words text-[14px] leading-7 [overflow-wrap:anywhere] sm:text-[15px]">
      <div>
        <dt className="font-semibold">What you got right</dt>
        <dd className="text-[#383838] dark:text-[#c9c9c9]">
          {feedback.strengths}
        </dd>
      </div>
      <div>
        <dt className="font-semibold">What to improve</dt>
        <dd className="text-[#383838] dark:text-[#c9c9c9]">
          {feedback.improvement}
        </dd>
      </div>
    </dl>
  );
}

function AnswerForm<Feedback>({
  id,
  questionId,
  label,
  submitLabel,
  draft,
  followUp,
  onChange,
  parseResponse,
  onResult,
}: {
  id: string;
  questionId: string;
  label: string;
  submitLabel: string;
  draft: string;
  followUp?: FollowUpContext;
  onChange: (draft: string) => void;
  parseResponse: (data: FeedbackResponse) => Feedback | null;
  onResult: (answer: string, feedback: Feedback) => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);

  const answer = draft.trim();

  async function checkAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer || activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/ai-practice/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, answer, followUp }),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (response.status === 429) {
        setError("AI feedback is busy. Wait a moment and try again.");
        return;
      }
      const data = (await response.json()) as FeedbackResponse;
      if (controller.signal.aborted) return;
      const feedback = parseResponse(data);
      if (!response.ok || !feedback) {
        setError(
          typeof data.message === "string"
            ? data.message
            : "Feedback is unavailable. Try again.",
        );
        return;
      }
      onResult(answer, feedback);
    } catch {
      if (!controller.signal.aborted)
        setError("Feedback is unavailable. Try again.");
    } finally {
      activeRequest.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <form
      onSubmit={checkAnswer}
      className={followUp ? "mt-4" : "mt-6"}
      aria-busy={pending}
    >
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      <textarea
        id={id}
        value={draft}
        onChange={(event) => {
          onChange(event.target.value);
          if (error) setError("");
        }}
        maxLength={maxAnswerLength}
        rows={followUp ? 3 : 5}
        aria-describedby={`${id}-note`}
        className={`${fieldClassName} resize-y py-2.5 leading-6`}
      />
      <div
        id={`${id}-note`}
        className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-[#777] dark:text-[#858585]"
      >
        <p>
          {followUp
            ? "Both of your answers are sent to Groq for feedback."
            : "Your answer is sent to Groq for feedback."}
        </p>
        <p className="font-[family-name:var(--font-geist-mono)]">
          {draft.length.toLocaleString("en-US")} /{" "}
          {maxAnswerLength.toLocaleString("en-US")}
        </p>
      </div>
      <button
        type="submit"
        disabled={pending || !answer}
        className={`mt-4 inline-flex min-h-10 items-center justify-center rounded-[9px] bg-[#151515] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-85 disabled:opacity-60 dark:border dark:border-white/[0.14] dark:bg-[#242424] dark:text-[#f3f3f1] dark:hover:bg-[#2b2b2b] ${focusRing}`}
      >
        {pending ? "Checking answer…" : submitLabel}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}

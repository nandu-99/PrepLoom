"use client";

import {
  visualizationCodePanelClassName,
  visualizationPanelsClassName,
} from "./visualization-panel-styles";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { startLessonPlayback } from "@/lib/lesson-playback";

type TraceStep = {
  title: string;
  explanation: string;
  line: number;
};

export const traceButton =
  "min-h-10 rounded-lg border border-black/15 px-3 text-sm font-medium hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:border-white/15 dark:hover:bg-white/10";
export const traceInput =
  "mt-1 block w-full min-w-0 rounded-lg border border-black/20 bg-white px-3 py-2 font-mono text-sm focus-visible:outline-2 dark:border-white/20 dark:bg-neutral-900";

const subscribe = () => () => {};
const getSpeechSupport = () =>
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const getServerSpeechSupport = () => false;

export function AlgorithmTrace<Step extends TraceStep>({
  steps,
  code,
  children,
}: {
  steps: Step[];
  code: string[];
  children: (step: Step) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [narration, setNarration] = useState(false);
  const [speechError, setSpeechError] = useState(false);
  const cancelPlayback = useRef<(() => void) | null>(null);
  const canSpeak = useSyncExternalStore(
    subscribe,
    getSpeechSupport,
    getServerSpeechSupport,
  );
  const step = steps[index];
  const last = steps.length - 1;
  const finished = index === last;

  useEffect(() => {
    if (!playing) return;
    const cancel = startLessonPlayback({
      delay: 1450 / speed,
      speak:
        narration && canSpeak
          ? (done, fail) => {
              const speech = new SpeechSynthesisUtterance(
                `${step.title}. ${step.explanation}`,
              );
              speech.onend = done;
              speech.onerror = fail;
              window.speechSynthesis.speak(speech);
              return () => {
                speech.onend = null;
                speech.onerror = null;
                window.speechSynthesis.cancel();
              };
            }
          : undefined,
      onComplete: () => {
        if (finished) setPlaying(false);
        else setIndex((current) => Math.min(current + 1, last));
      },
      onError: () => {
        setPlaying(false);
        setNarration(false);
        setSpeechError(true);
      },
    });
    cancelPlayback.current = cancel;
    return cancel;
  }, [canSpeak, finished, last, narration, playing, speed, step]);

  function pause() {
    cancelPlayback.current?.();
    setPlaying(false);
  }

  function move(next: number) {
    pause();
    setIndex(next);
  }

  return (
    <div className={visualizationPanelsClassName}>
      <section
        aria-label="Algorithm playback"
        className="min-w-0 rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#111]"
      >
        <div className="space-y-3 border-b border-black/10 p-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={traceButton}
              onClick={() => move(0)}
            >
              Restart
            </button>
            <button
              type="button"
              className={traceButton}
              disabled={index === 0}
              onClick={() => move(index - 1)}
            >
              Previous step
            </button>
            <button
              type="button"
              className={traceButton}
              onClick={() => {
                if (playing) pause();
                else {
                  if (finished) setIndex(0);
                  setPlaying(true);
                }
              }}
            >
              {playing ? "Pause" : finished ? "Replay" : "Play"}
            </button>
            <button
              type="button"
              className={traceButton}
              disabled={finished}
              onClick={() => move(index + 1)}
            >
              Next step
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex items-center gap-2 text-xs font-medium">
              Speed
              <select
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
                className={traceButton}
              >
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={2}>2×</option>
              </select>
            </label>
            <label className="flex min-h-10 items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={narration}
                disabled={!canSpeak}
                onChange={(event) => {
                  setSpeechError(false);
                  setNarration(event.target.checked);
                }}
              />
              Voice narration
            </label>
          </div>
          {speechError && (
            <p role="status" className="text-xs">
              Voice playback failed. Use the controls to continue.
            </p>
          )}
          <label className="block text-xs font-medium">
            Step {index + 1} of {steps.length}
            <input
              type="range"
              aria-label="Lesson step"
              aria-valuetext={`Step ${index + 1} of ${steps.length}: ${step.title}`}
              min={0}
              max={last}
              value={index}
              onChange={(event) => move(Number(event.target.value))}
              className="mt-2 block w-full accent-neutral-700 dark:accent-neutral-300"
            />
          </label>
        </div>
        <div className="p-4">
          {children(step)}
          <div
            aria-live={playing && narration ? "off" : "polite"}
            aria-atomic="true"
            className="mt-4 border-t border-black/10 pt-4 dark:border-white/10"
          >
            <h2 className="text-sm font-semibold">{step.title}</h2>
            <p className="mt-1 text-sm/6 text-neutral-600 dark:text-neutral-400">
              {step.explanation}
            </p>
          </div>
        </div>
      </section>
      <section
        aria-label="Python code"
        className={visualizationCodePanelClassName}
      >
        <h2 className="border-b border-black/10 px-4 py-3 text-sm font-semibold dark:border-white/10">
          Python
        </h2>
        <div className="overflow-x-auto py-2">
          <ol className="min-w-max font-mono text-xs/6">
            {code.map((line, index) => (
              <li
                key={index}
                aria-current={step.line === index + 1 ? "step" : undefined}
                className={
                  step.line === index + 1
                    ? "bg-neutral-200 font-medium dark:bg-neutral-800"
                    : ""
                }
              >
                <span
                  aria-hidden="true"
                  className="inline-block w-9 pr-2 text-right text-neutral-500"
                >
                  {index + 1}
                </span>
                <code className="whitespace-pre pr-4">{line}</code>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

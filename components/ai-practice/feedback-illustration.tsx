"use client";

import { ArrowRight, Check, CornerDownRight, Pencil } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export function FeedbackIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="img"
      aria-label="Example practice flow. A written answer receives feedback and a follow-up question."
      className="hidden w-full min-w-0 md:block"
    >
      <div
        aria-hidden="true"
        className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1.45fr)] items-center gap-2.5"
      >
        <div className="rounded-[10px] border border-black/[0.1] bg-white/45 p-3 dark:border-white/[0.11] dark:bg-white/[0.025]">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#606060] dark:text-[#a8a8a8]">
            <Pencil className="size-3" strokeWidth={1.7} />
            Your answer
          </div>
          <p className="mt-2 text-[13px] leading-5">Threads share memory.</p>
        </div>

        <motion.div
          initial={false}
          animate={reduceMotion ? undefined : { x: [0, 3, 0] }}
          transition={{ delay: 0.18, duration: 0.55, ease: "easeInOut" }}
          className="text-[#777] dark:text-[#858585]"
        >
          <ArrowRight className="size-4" strokeWidth={1.7} />
        </motion.div>

        <motion.div
          initial={false}
          animate={reduceMotion ? undefined : { y: [3, 0], opacity: [0.68, 1] }}
          transition={{ delay: 0.25, duration: 0.48, ease: "easeOut" }}
          className="divide-y divide-black/[0.08] rounded-[10px] border border-black/[0.11] bg-white/75 dark:divide-white/[0.09] dark:border-white/[0.12] dark:bg-[#111]"
        >
          <div className="grid grid-cols-[auto_1fr] items-start gap-2 px-3 py-2.5">
            <Check
              className="mt-0.5 size-3.5 text-[#606060] dark:text-[#a8a8a8]"
              strokeWidth={1.7}
            />
            <div>
              <p className="text-[11px] font-medium text-[#606060] dark:text-[#a8a8a8]">
                Feedback
              </p>
              <p className="mt-0.5 text-[12px] leading-[1.45]">
                You identified shared memory.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-[auto_1fr] items-start gap-2 px-3 py-2.5">
            <CornerDownRight
              className="mt-0.5 size-3.5 text-[#606060] dark:text-[#a8a8a8]"
              strokeWidth={1.7}
            />
            <div>
              <p className="text-[11px] font-medium text-[#606060] dark:text-[#a8a8a8]">
                Follow-up
              </p>
              <p className="mt-0.5 text-[12px] leading-[1.45]">
                What does each thread keep private?
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

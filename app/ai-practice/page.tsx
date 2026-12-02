import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AiPractice } from "@/components/ai-practice/ai-practice";
import { FeedbackIllustration } from "@/components/ai-practice/feedback-illustration";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { aiPracticeSubjects } from "@/lib/ai-practice-catalog";
import { featureFlags } from "@/lib/feature-flags";

export const metadata: Metadata = {
  title: "AI Interview Practice | PrepLoom",
  description:
    "Practice technical interview questions in your own words and get feedback and a follow-up question.",
};

export default function AiPracticePage() {
  if (!featureFlags.aiPractice) notFound();

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#f7f7f5] font-[family-name:var(--font-geist-sans)] text-[#151515] selection:bg-[#151515] selection:text-white dark:bg-[#0a0a0a] dark:text-[#f3f3f1] dark:selection:bg-white/[0.14] dark:selection:text-[#f3f3f1]">
      <a
        href="#ai-practice-main"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-[10px] bg-[#151515] px-4 py-2 text-[13px] font-medium text-white transition-transform focus:translate-y-0 dark:border dark:border-white/[0.14] dark:bg-[#242424] dark:text-[#f3f3f1]"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="ai-practice-main">
        <section className="border-b border-black/[0.08] px-5 py-7 dark:border-white/[0.09] sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          <div className="mx-auto grid max-w-[1240px] items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(300px,0.68fr)] lg:gap-12">
            <div className="min-w-0">
              <Link
                href="/interview-questions"
                className="inline-flex items-center gap-2 rounded-[8px] text-[12px] text-[#606060] transition-colors hover:text-[#151515] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40 dark:text-[#a8a8a8] dark:hover:text-white dark:focus-visible:ring-white/50"
              >
                <ArrowLeft
                  className="size-4"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                Interview questions
              </Link>
              <h1 className="mt-4 text-balance text-[clamp(2rem,4.6vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.055em]">
                AI interview practice
              </h1>
              <p className="mt-3 max-w-[50ch] text-[15px] leading-6 text-[#555] dark:text-[#b3b3b3] sm:text-[16px] sm:leading-7">
                Answer in your own words. Get feedback and a follow-up question
                to practice next.
              </p>
            </div>
            <FeedbackIllustration />
          </div>
        </section>
        <section className="px-5 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="mx-auto min-w-0 max-w-[1240px]">
            <AiPractice
              subjects={aiPracticeSubjects.map(({ id, name, questions }) => ({
                id,
                name,
                questions: questions.map(({ id, question, answer }) => ({
                  id,
                  question,
                  answer,
                })),
              }))}
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

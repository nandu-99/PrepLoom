import type { ReactNode } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { VisualizationNav } from "@/components/dsa/visualization-nav";

export default function VisualizationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] bg-[#f7f7f5] font-[family-name:var(--font-geist-sans)] text-[#151515] dark:bg-[#0a0a0a] dark:text-[#f3f3f1]">
      <a
        href="#visualizer-main"
        className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-neutral-800 px-4 py-2 text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-[1800px] lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside
          aria-label="Visualization lessons"
          className="border-b border-black/10 px-5 py-5 dark:border-white/10 lg:sticky lg:top-[68px] lg:h-[calc(100dvh-68px)] lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-3"
        >
          <Link
            href="/dsa"
            className="block px-3 text-xs text-neutral-600 hover:underline dark:text-neutral-400"
          >
            Back to DSA sheets
          </Link>
          <h2 className="mt-7 px-3 text-sm font-semibold">Visualizations</h2>
          <VisualizationNav />
        </aside>
        <main
          id="visualizer-main"
          tabIndex={-1}
          className="min-w-0 px-4 py-6 sm:px-6 lg:px-7"
        >
          {children}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}

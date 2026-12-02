"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { dsaVisualizationGroups } from "@/lib/dsa-visualizations";

export function VisualizationNav() {
  const pathname = usePathname();

  return (
    <nav
      className="mt-5 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 lg:block lg:space-y-5"
      aria-label="Algorithms"
    >
      {dsaVisualizationGroups.map((group) => (
        <div key={group.title}>
          <p className="px-3 text-xs text-neutral-500 dark:text-neutral-400">
            {group.title}
          </p>
          {group.lessons.map((lesson) => {
            const active = pathname === lesson.href;
            return (
              <Link
                key={lesson.href}
                href={lesson.href}
                aria-current={active ? "page" : undefined}
                className={`mt-1 block rounded-lg px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "bg-neutral-200/70 font-medium dark:bg-neutral-800" : "text-neutral-600 hover:bg-black/5 dark:text-neutral-400 dark:hover:bg-white/5"}`}
              >
                {lesson.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

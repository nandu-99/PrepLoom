import type { Metadata } from "next";
import { DijkstraVisualizer } from "@/components/dsa/dijkstra-visualizer";

export const metadata: Metadata = {
  title: "Dijkstra’s Shortest Path Visualizer | PrepLoom",
  description:
    "Build a weighted graph and watch Dijkstra’s algorithm improve tentative distances and find shortest paths.",
};

export default function DijkstraPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.055em] sm:text-4xl">
        Dijkstra’s shortest path
      </h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        Visit the closest unsettled node, then check whether going through it
        gives its neighbors a shorter route.
      </p>
      <p className="mt-2 mb-4 text-xs text-neutral-600 dark:text-neutral-400">
        Undirected graph · Non-negative edge weights · O(V² + E) time when
        scanning for the next node
      </p>
      <DijkstraVisualizer />
    </>
  );
}

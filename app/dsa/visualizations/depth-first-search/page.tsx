import type { Metadata } from "next";
import {
  GraphTraversalLesson,
  type GraphSearchParams,
} from "@/components/dsa/graph-traversal-lesson";

export const metadata: Metadata = {
  title: "Depth-First Search Visualizer | PrepLoom",
  description:
    "Build a graph and see how depth-first search explores and backtracks with a live call stack.",
};

export default function DepthFirstSearchPage({
  searchParams,
}: {
  searchParams: GraphSearchParams;
}) {
  return <GraphTraversalLesson mode="dfs" searchParams={searchParams} />;
}

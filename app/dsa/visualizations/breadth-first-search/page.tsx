import type { Metadata } from "next";
import {
  GraphTraversalLesson,
  type GraphSearchParams,
} from "@/components/dsa/graph-traversal-lesson";

export const metadata: Metadata = {
  title: "Breadth-First Search Visualizer | PrepLoom",
  description:
    "Build a graph and step through breadth-first search with a live queue and highlighted Python code.",
};

export default function BreadthFirstSearchPage({
  searchParams,
}: {
  searchParams: GraphSearchParams;
}) {
  return <GraphTraversalLesson mode="bfs" searchParams={searchParams} />;
}

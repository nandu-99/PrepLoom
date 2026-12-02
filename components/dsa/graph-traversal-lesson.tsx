import { GraphTraversalVisualizer } from "./graph-traversal-visualizer";
import {
  defaultGraph,
  parseGraph,
  type Traversal,
} from "@/lib/graph-traversal";

export type GraphSearchParams = Promise<{
  nodes?: string | string[];
  edges?: string | string[];
  start?: string | string[];
}>;

export async function GraphTraversalLesson({
  mode,
  searchParams,
}: {
  mode: Traversal;
  searchParams: GraphSearchParams;
}) {
  const { nodes, edges, start } = await searchParams;
  let graph = defaultGraph;
  let invalid = false;
  if (nodes !== undefined || edges !== undefined || start !== undefined) {
    try {
      if (
        typeof nodes !== "string" ||
        typeof edges !== "string" ||
        typeof start !== "string"
      ) {
        throw new Error("Incomplete graph.");
      }
      graph = parseGraph(nodes, edges, start);
    } catch {
      invalid = true;
    }
  }

  const breadthFirst = mode === "bfs";
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.055em] sm:text-4xl">
        {breadthFirst ? "Breadth-first search" : "Depth-first search"}
      </h1>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        {breadthFirst
          ? "Visit the nearest nodes first using a queue."
          : "Follow each branch as far as possible, then backtrack."}
      </p>
      <p className="mt-2 mb-4 text-xs text-neutral-600 dark:text-neutral-400">
        O(V + E) time · O(V) auxiliary space · Undirected graph · Neighbors
        visited alphabetically
      </p>
      {invalid && (
        <p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-400">
          That graph is invalid. Showing the example instead.
        </p>
      )}
      <GraphTraversalVisualizer
        key={JSON.stringify(graph)}
        mode={mode}
        initialGraph={graph}
      />
    </>
  );
}

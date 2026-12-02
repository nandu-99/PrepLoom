"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  parseGraph,
  traversalCode,
  traversalSteps,
  type Graph,
  type Traversal,
} from "@/lib/graph-traversal";
import { AlgorithmTrace, traceButton, traceInput } from "./algorithm-trace";
import { graphDiagramNodes, TraceDiagram } from "./trace-diagram";

export function GraphTraversalVisualizer({
  mode,
  initialGraph,
}: {
  mode: Traversal;
  initialGraph: Graph;
}) {
  const [graph, setGraph] = useState(initialGraph);
  const [nodes, setNodes] = useState(initialGraph.nodes.join(", "));
  const [edges, setEdges] = useState(
    initialGraph.edges.map((edge) => edge.join("-")).join(", "),
  );
  const [start, setStart] = useState(initialGraph.start);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const steps = useMemo(() => traversalSteps(graph, mode), [graph, mode]);
  const breadthFirst = mode === "bfs";
  const otherLesson = breadthFirst
    ? "depth-first-search"
    : "breadth-first-search";

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setGraph(parseGraph(nodes, edges, start));
      setRevision((current) => current + 1);
      setError("");
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  return (
    <>
      <form
        onSubmit={apply}
        className="mb-5 rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-[#111]"
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_5rem_auto] sm:items-end">
          <label className="min-w-0 text-xs font-medium">
            Nodes, e.g. A, B, C
            <input
              className={traceInput}
              autoComplete="off"
              value={nodes}
              onChange={(event) => setNodes(event.target.value)}
              aria-describedby={error ? "graph-error" : undefined}
            />
          </label>
          <label className="min-w-0 text-xs font-medium">
            Edges, e.g. A-B, B-C
            <input
              className={traceInput}
              autoComplete="off"
              value={edges}
              onChange={(event) => setEdges(event.target.value)}
              aria-describedby={error ? "graph-error" : undefined}
            />
          </label>
          <label className="min-w-0 text-xs font-medium">
            Start node
            <input
              className={traceInput}
              autoComplete="off"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              aria-describedby={error ? "graph-error" : undefined}
            />
          </label>
          <button className={traceButton} type="submit">
            Apply graph
          </button>
        </div>
        {error && (
          <p
            id="graph-error"
            role="alert"
            className="mt-2 text-sm text-red-700 dark:text-red-400"
          >
            {error}
          </p>
        )}
        <Link
          href={{
            pathname: `/dsa/visualizations/${otherLesson}`,
            query: {
              nodes: graph.nodes.join(","),
              edges: graph.edges.map((edge) => edge.join("-")).join(","),
              start: graph.start,
            },
          }}
          className="mt-3 inline-flex min-h-8 items-center text-xs font-medium underline underline-offset-4 hover:text-neutral-600 dark:hover:text-neutral-300"
        >
          Try this graph with {breadthFirst ? "DFS" : "BFS"}
        </Link>
      </form>
      <AlgorithmTrace key={revision} steps={steps} code={traversalCode[mode]}>
        {(step) => (
          <>
            <TraceDiagram
              nodes={graphDiagramNodes(
                graph.nodes,
                step.active,
                step.neighbor,
                step.order,
              )}
              edges={graph.edges}
              activeEdge={
                step.active && step.neighbor
                  ? [step.active, step.neighbor]
                  : null
              }
            />
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-black/[0.04] p-3 dark:bg-white/[0.06]">
                <dt className="text-xs font-medium">
                  {breadthFirst ? "Queue (front first)" : "Current call stack"}
                </dt>
                <dd className="mt-1 font-mono">
                  {step.frontier.join(" → ") || "Empty"}
                </dd>
              </div>
              <div className="rounded-lg bg-black/[0.04] p-3 dark:bg-white/[0.06]">
                <dt className="text-xs font-medium">Visit order</dt>
                <dd className="mt-1 font-mono">
                  {step.order.join(" → ") || "None yet"}
                </dd>
              </div>
            </dl>
          </>
        )}
      </AlgorithmTrace>
    </>
  );
}

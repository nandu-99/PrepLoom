"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  defaultWeightedGraph,
  dijkstraCode,
  dijkstraSteps,
  parseWeightedGraph,
} from "@/lib/graph-traversal";
import { AlgorithmTrace, traceButton, traceInput } from "./algorithm-trace";
import { graphDiagramNodes, TraceDiagram } from "./trace-diagram";

export function DijkstraVisualizer() {
  const [graph, setGraph] = useState(defaultWeightedGraph);
  const [nodes, setNodes] = useState(defaultWeightedGraph.nodes.join(", "));
  const [edges, setEdges] = useState(
    defaultWeightedGraph.edges
      .map(([left, right, weight]) => `${left}-${right}:${weight}`)
      .join(", "),
  );
  const [start, setStart] = useState(defaultWeightedGraph.start);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const steps = useMemo(() => dijkstraSteps(graph), [graph]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setGraph(parseWeightedGraph(nodes, edges, start));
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
              aria-describedby={error ? "dijkstra-error" : undefined}
            />
          </label>
          <label className="min-w-0 text-xs font-medium">
            Weighted edges, e.g. A-B:4
            <input
              className={traceInput}
              autoComplete="off"
              value={edges}
              onChange={(event) => setEdges(event.target.value)}
              aria-describedby={error ? "dijkstra-error" : undefined}
            />
          </label>
          <label className="min-w-0 text-xs font-medium">
            Start node
            <input
              className={traceInput}
              autoComplete="off"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              aria-describedby={error ? "dijkstra-error" : undefined}
            />
          </label>
          <button className={traceButton} type="submit">
            Apply graph
          </button>
        </div>
        {error && (
          <p
            id="dijkstra-error"
            role="alert"
            className="mt-2 text-sm text-red-700 dark:text-red-400"
          >
            {error}
          </p>
        )}
      </form>
      <AlgorithmTrace key={revision} steps={steps} code={dijkstraCode}>
        {(step) => (
          <>
            <TraceDiagram
              nodes={graphDiagramNodes(
                graph.nodes,
                step.active,
                step.neighbor,
                step.settled,
              )}
              edges={graph.edges}
              activeEdge={
                step.active && step.neighbor
                  ? [step.active, step.neighbor]
                  : null
              }
            />
            {graph.edges.length > 0 && (
              <p className="sr-only">
                Edge weights:{" "}
                {graph.edges
                  .map(
                    ([left, right, weight]) => `${left} to ${right}, ${weight}`,
                  )
                  .join("; ")}
                .
              </p>
            )}
            <table className="mt-4 w-full text-left text-xs sm:text-sm">
              <caption className="mb-2 text-left text-sm font-medium">
                Distances from {graph.start}
              </caption>
              <thead>
                <tr className="border-b border-black/10 text-neutral-600 dark:border-white/10 dark:text-neutral-400">
                  <th scope="col" className="py-2 pr-2">
                    Node
                  </th>
                  <th scope="col" className="py-2 pr-2">
                    Distance
                  </th>
                  <th scope="col" className="py-2 pr-2">
                    Previous
                  </th>
                  <th scope="col" className="py-2">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {graph.nodes.map((node) => {
                  const distance = step.distances[node];
                  const reachable = Number.isFinite(distance);
                  const current =
                    node === step.active || node === step.neighbor;
                  const status = step.settled.includes(node)
                    ? "Final"
                    : reachable
                      ? "Tentative"
                      : step.line === dijkstraCode.length
                        ? "Unreachable"
                        : "Undiscovered";
                  return (
                    <tr
                      key={node}
                      className={`border-b border-black/5 dark:border-white/5 ${current ? "bg-amber-50 dark:bg-amber-950/40" : ""}`}
                    >
                      <th
                        scope="row"
                        className="py-2 pr-2 font-mono font-medium"
                      >
                        {node}
                      </th>
                      <td className="py-2 pr-2 font-mono">
                        {reachable ? (
                          distance
                        ) : (
                          <span aria-label="Infinity">∞</span>
                        )}
                      </td>
                      <td className="py-2 pr-2 font-mono">
                        {step.previous[node] ?? "—"}
                      </td>
                      <td className="py-2">{status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}
      </AlgorithmTrace>
    </>
  );
}

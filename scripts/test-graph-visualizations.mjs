import assert from "node:assert/strict";
import { test } from "node:test";
import {
  defaultGraph,
  defaultWeightedGraph,
  dijkstraCode,
  dijkstraSteps,
  parseWeightedGraph,
  parseGraph,
  traversalCode,
  traversalSteps,
} from "../lib/graph-traversal.ts";

test("Dijkstra improves tentative distances and records a shortest route", () => {
  const graph = parseWeightedGraph(
    "D, C, B, A",
    "A-B:9, A-C:2, C-B:1, B-D:0",
    "a",
  );
  const steps = dijkstraSteps(graph);
  assert.equal(steps[0].distances.B, Infinity);
  assert.ok(steps.some((step) => step.distances.B === 9));
  assert.deepEqual(steps.at(-1).distances, { A: 0, B: 3, C: 2, D: 3 });
  assert.deepEqual(steps.at(-1).previous, { A: null, B: "C", C: "A", D: "B" });
  assert.deepEqual(steps.at(-1).settled, ["A", "C", "B", "D"]);
  assert.ok(
    steps.every((step) => step.line >= 1 && step.line <= dijkstraCode.length),
  );
  assert.deepEqual(dijkstraSteps(defaultWeightedGraph).at(-1).distances, {
    A: 0,
    B: 2,
    C: 6,
    D: 6,
    E: 8,
    F: 5,
  });
});

test("Dijkstra leaves unreachable nodes at infinity and validates weighted edges", () => {
  const graph = parseWeightedGraph("A,B,C", "A-B:4", "A");
  const steps = dijkstraSteps(graph);
  assert.deepEqual(steps.at(-1).distances, { A: 0, B: 4, C: Infinity });
  assert.ok(
    steps.some((step) => step.title === "Remaining nodes are unreachable"),
  );
  assert.deepEqual(
    dijkstraSteps(parseWeightedGraph("Q", "", "Q")).at(-1).distances,
    { Q: 0 },
  );
  assert.throws(() => parseWeightedGraph("A,B", "A-B:-1", "A"), /0 to 99/);
  assert.throws(
    () => parseWeightedGraph("A,B", "B-A:2,A-B:3", "A"),
    /only one weight/,
  );
  assert.throws(
    () => parseWeightedGraph("A,B", "A-C:1", "A"),
    /different nodes/,
  );
});

test("the same graph produces distinct deterministic BFS and DFS orders", () => {
  const expected = {
    bfs: ["A", "B", "C", "D", "E", "F"],
    dfs: ["A", "B", "D", "E", "F", "C"],
  };
  for (const mode of ["bfs", "dfs"]) {
    const steps = traversalSteps(defaultGraph, mode);
    assert.deepEqual(steps.at(-1).order, expected[mode]);
    assert.deepEqual(steps.at(-1).frontier, []);
    assert.ok(
      steps.every(
        (step) => step.line >= 1 && step.line <= traversalCode[mode].length,
      ),
    );
  }
});

test("traversals handle an isolated start, cycles, and duplicate undirected edges", () => {
  const graph = parseGraph("d,c,a,b", "c-a, b-a,b-c,a-c", "d");
  assert.equal(graph.edges.length, 3);
  for (const mode of ["bfs", "dfs"]) {
    assert.deepEqual(traversalSteps(graph, mode).at(-1).order, ["D"]);
    assert.deepEqual(
      traversalSteps({ ...graph, start: "A" }, mode).at(-1).order,
      ["A", "B", "C"],
    );
  }
  assert.throws(() => parseGraph("A,A", "", "A"), /unique/);
  assert.throws(() => parseGraph("A,B", "A-C", "A"), /different nodes/);
  assert.throws(() => parseGraph("A,B", "", "C"), /start node/);
});

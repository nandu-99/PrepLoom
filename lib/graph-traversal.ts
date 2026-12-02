export type Graph = {
  nodes: string[];
  edges: [string, string][];
  start: string;
};

export type Traversal = "bfs" | "dfs";

export function parseGraph(
  nodeText: string,
  edgeText: string,
  startText: string,
): Graph {
  if (edgeText.length > 280)
    throw new Error("Keep the edge list under 280 characters.");
  const nodes = nodeText
    .toUpperCase()
    .split(",")
    .map((node) => node.trim())
    .sort();
  const uniqueNodes = new Set(nodes);
  const start = startText.trim().toUpperCase();
  if (
    nodes.length > 8 ||
    nodes.some((node) => !/^[A-Z]$/.test(node)) ||
    uniqueNodes.size !== nodes.length
  ) {
    throw new Error(
      "Enter 1–8 unique node labels using single letters, separated by commas.",
    );
  }
  if (!uniqueNodes.has(start))
    throw new Error("Choose a start node from the list.");

  const edges: Graph["edges"] = [];
  const seen = new Set<string>();
  for (const edge of edgeText.trim() ? edgeText.toUpperCase().split(",") : []) {
    const match = /^\s*([A-Z])\s*-\s*([A-Z])\s*$/.exec(edge);
    if (!match)
      throw new Error(
        "Enter edges like A-B, B-C, using labels from the node list.",
      );
    const [left, right] = [match[1], match[2]].sort();
    if (!uniqueNodes.has(left) || !uniqueNodes.has(right) || left === right) {
      throw new Error(
        "Each edge must connect two different nodes from the list.",
      );
    }
    const key = left + right;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push([left, right]);
  }
  return { nodes, edges, start };
}

export const defaultGraph = parseGraph(
  "A,B,C,D,E,F",
  "A-B,A-C,B-D,B-E,C-F,E-F",
  "A",
);

export const traversalCode = {
  bfs: [
    "def bfs(graph, start):",
    "    from collections import deque",
    "    queue = deque([start])",
    "    seen = {start}",
    "    order = []",
    "    while queue:",
    "        node = queue.popleft()",
    "        order.append(node)",
    "        for other in graph[node]:",
    "            if other not in seen:",
    "                seen.add(other)",
    "                queue.append(other)",
    "    return order",
  ],
  dfs: [
    "def dfs(graph, start):",
    "    seen = set()",
    "    order = []",
    "    def visit(node):",
    "        seen.add(node)",
    "        order.append(node)",
    "        for other in graph[node]:",
    "            if other not in seen:",
    "                visit(other)",
    "        return",
    "    visit(start)",
    "    return order",
  ],
};

export function traversalSteps(graph: Graph, traversal: Traversal) {
  const adjacent = new Map(graph.nodes.map((node) => [node, [] as string[]]));
  for (const [left, right] of graph.edges) {
    adjacent.get(left)?.push(right);
    adjacent.get(right)?.push(left);
  }
  for (const neighbors of adjacent.values()) neighbors.sort();

  const seen = new Set<string>();
  const order: string[] = [];
  const frontier: string[] = [];
  const steps: {
    line: number;
    title: string;
    explanation: string;
    active: string | null;
    neighbor: string | null;
    order: string[];
    frontier: string[];
  }[] = [];

  function add(
    line: number,
    title: string,
    explanation: string,
    active: string | null = null,
    neighbor: string | null = null,
  ) {
    steps.push({
      line,
      title,
      explanation,
      active,
      neighbor,
      order: [...order],
      frontier: [...frontier],
    });
  }

  if (traversal === "bfs") {
    frontier.push(graph.start);
    seen.add(graph.start);
    add(
      3,
      "Enqueue the start",
      `Put ${graph.start} at the front of the queue.`,
      graph.start,
    );
    while (frontier.length) {
      const node = frontier.shift()!;
      order.push(node);
      add(
        8,
        `Visit ${node}`,
        `Take ${node} from the front of the queue.`,
        node,
      );
      for (const neighbor of adjacent.get(node) ?? []) {
        if (seen.has(neighbor)) {
          add(
            10,
            `Skip ${neighbor}`,
            `${neighbor} has already been discovered.`,
            node,
            neighbor,
          );
          continue;
        }
        seen.add(neighbor);
        frontier.push(neighbor);
        add(
          12,
          `Enqueue ${neighbor}`,
          `Add ${neighbor} to the back of the queue.`,
          node,
          neighbor,
        );
      }
    }
  } else {
    function visit(node: string) {
      seen.add(node);
      order.push(node);
      frontier.push(node);
      add(
        6,
        `Visit ${node}`,
        `Add ${node} to the current path and explore its neighbors.`,
        node,
      );
      for (const neighbor of adjacent.get(node) ?? []) {
        if (seen.has(neighbor)) {
          add(
            8,
            `Skip ${neighbor}`,
            `${neighbor} has already been visited.`,
            node,
            neighbor,
          );
          continue;
        }
        add(
          9,
          `Follow the edge to ${neighbor}`,
          `Explore ${neighbor}'s branch before returning to ${node}.`,
          node,
          neighbor,
        );
        visit(neighbor);
      }
      frontier.pop();
      const parent = frontier.at(-1);
      add(
        10,
        parent ? `Return to ${parent}` : "Return from the start",
        `${node} has no more neighbors to explore.`,
        parent ?? null,
      );
    }
    add(
      11,
      "Start the traversal",
      `Call visit on ${graph.start}.`,
      graph.start,
    );
    visit(graph.start);
  }

  add(
    traversal === "bfs" ? 13 : 12,
    "Traversal complete",
    "Every node reachable from the start has been visited.",
  );
  return steps;
}

type WeightedEdge = [left: string, right: string, weight: number];
type WeightedGraph = Omit<Graph, "edges"> & { edges: WeightedEdge[] };

export function parseWeightedGraph(
  nodes: string,
  edges: string,
  start: string,
): WeightedGraph {
  const graph = parseGraph(nodes, "", start);
  const entries = edges.trim() ? edges.split(",") : [];
  if (entries.length > 28 || edges.length > 420) {
    throw new Error("Use up to 28 weighted edges.");
  }

  const weights = new Map<string, number>();
  const weightedEdges: WeightedEdge[] = [];
  for (const entry of entries) {
    const match = /^\s*([A-Z])\s*-\s*([A-Z])\s*:\s*(\d{1,2})\s*$/i.exec(entry);
    if (!match)
      throw new Error(
        "Enter weighted edges like A-B:4. Use whole-number weights from 0 to 99.",
      );
    const [left, right] = [
      match[1].toUpperCase(),
      match[2].toUpperCase(),
    ].sort();
    if (
      left === right ||
      !graph.nodes.includes(left) ||
      !graph.nodes.includes(right)
    ) {
      throw new Error(
        "Each edge must connect two different nodes from the list.",
      );
    }
    const weight = Number(match[3]);
    const key = left + right;
    if (weights.has(key))
      throw new Error(`Enter only one weight for edge ${left}-${right}.`);
    weights.set(key, weight);
    weightedEdges.push([left, right, weight]);
  }
  return { ...graph, edges: weightedEdges };
}

export const defaultWeightedGraph = parseWeightedGraph(
  "A,B,C,D,E,F",
  "A-B:2,A-C:6,B-D:4,B-F:3,C-D:1,C-E:5,D-E:2,E-F:4",
  "A",
);

export const dijkstraCode = [
  "def dijkstra(graph, start):",
  "    dist = {node: float('inf') for node in graph}",
  "    prev = {node: None for node in graph}",
  "    dist[start] = 0",
  "    remaining = set(graph)",
  "    while remaining:",
  "        node = min(remaining, key=lambda v: (dist[v], v))",
  "        if dist[node] == float('inf'):",
  "            break",
  "        remaining.remove(node)",
  "        for other, weight in graph[node]:",
  "            if other not in remaining:",
  "                continue",
  "            candidate = dist[node] + weight",
  "            if candidate < dist[other]:",
  "                dist[other] = candidate",
  "                prev[other] = node",
  "    return dist, prev",
];

export function dijkstraSteps(graph: WeightedGraph) {
  const adjacency = new Map(
    graph.nodes.map((node) => [node, [] as [string, number][]]),
  );
  for (const [left, right, weight] of graph.edges) {
    adjacency.get(left)!.push([right, weight]);
    adjacency.get(right)!.push([left, weight]);
  }
  const distances: Record<string, number> = Object.fromEntries(
    graph.nodes.map((node) => [node, Infinity]),
  );
  const previous: Record<string, string | null> = Object.fromEntries(
    graph.nodes.map((node) => [node, null]),
  );
  distances[graph.start] = 0;
  const remaining = new Set(graph.nodes);
  const settled: string[] = [];
  const steps: {
    line: number;
    title: string;
    explanation: string;
    distances: Record<string, number>;
    previous: Record<string, string | null>;
    settled: string[];
    active: string | null;
    neighbor: string | null;
  }[] = [];

  function add(
    line: number,
    title: string,
    explanation: string,
    active: string | null = null,
    neighbor: string | null = null,
  ) {
    steps.push({
      line,
      title,
      explanation,
      distances: { ...distances },
      previous: { ...previous },
      settled: [...settled],
      active,
      neighbor,
    });
  }

  add(
    4,
    `Start at ${graph.start}`,
    "The starting distance is zero. Every other distance starts at infinity.",
    graph.start,
  );
  while (remaining.size > 0) {
    const node = [...remaining].reduce((nearest, candidate) =>
      distances[candidate] < distances[nearest] ? candidate : nearest,
    );
    if (!Number.isFinite(distances[node])) {
      add(
        9,
        "Remaining nodes are unreachable",
        "Every unsettled node still has infinite distance.",
      );
      break;
    }
    remaining.delete(node);
    settled.push(node);
    add(
      10,
      `Settle ${node}`,
      `${node} has the smallest tentative distance, ${distances[node]}. That distance is now final.`,
      node,
    );
    for (const [neighbor, weight] of adjacency.get(node)!) {
      if (!remaining.has(neighbor)) continue;
      const candidate = distances[node] + weight;
      add(
        14,
        `Check ${node}–${neighbor}`,
        `Going through ${node} would cost ${distances[node]} + ${weight} = ${candidate}.`,
        node,
        neighbor,
      );
      if (candidate < distances[neighbor]) {
        distances[neighbor] = candidate;
        previous[neighbor] = node;
        add(
          17,
          `Improve ${neighbor} to ${candidate}`,
          `Save ${node} as ${neighbor}'s predecessor on the shorter route.`,
          node,
          neighbor,
        );
      } else {
        add(
          15,
          `Keep the distance to ${neighbor}`,
          `The existing distance, ${distances[neighbor]}, is already as short or shorter.`,
          node,
          neighbor,
        );
      }
    }
  }

  add(
    18,
    "Shortest distances found",
    "Follow the predecessors backward to reconstruct each reachable node's shortest path.",
  );
  return steps;
}

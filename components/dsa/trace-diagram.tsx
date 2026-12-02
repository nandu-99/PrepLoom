type DiagramNode = {
  id: string;
  label: string | number;
  x: number;
  y: number;
  state?: "active" | "marked";
};

export function graphDiagramNodes(
  nodes: string[],
  active: string | null,
  neighbor: string | null,
  marked: string[],
): DiagramNode[] {
  return nodes.map((node, index) => {
    const angle = (index / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return {
      id: node,
      label: node,
      x: nodes.length === 1 ? 50 : 50 + 38 * Math.cos(angle),
      y: nodes.length === 1 ? 50 : 50 + 36 * Math.sin(angle),
      state:
        node === active || node === neighbor
          ? "active"
          : marked.includes(node)
            ? "marked"
            : undefined,
    };
  });
}

export function TraceDiagram({
  nodes,
  edges,
  activeEdge,
}: {
  nodes: DiagramNode[];
  edges: [string, string, number?][];
  activeEdge?: [string, string] | null;
}) {
  const positions = new Map(nodes.map((node) => [node.id, node]));
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[2/1] w-full max-w-xl"
    >
      {edges.map(([left, right]) => {
        const from = positions.get(left)!;
        const to = positions.get(right)!;
        const dx = to.x - from.x;
        const dy = (to.y - from.y) / 2;
        const highlighted =
          activeEdge?.includes(left) && activeEdge.includes(right);
        return (
          <span
            key={`${left}-${right}`}
            className={`absolute h-px origin-left ${highlighted ? "bg-amber-600 dark:bg-amber-400" : "bg-neutral-300 dark:bg-neutral-700"}`}
            style={{
              left: `${from.x}%`,
              top: `${from.y}%`,
              width: `${Math.hypot(dx, dy)}%`,
              transform: `rotate(${Math.atan2(dy, dx)}rad)`,
            }}
          />
        );
      })}
      {edges.map(([left, right, weight]) => {
        if (weight === undefined) return null;
        const from = positions.get(left)!;
        const to = positions.get(right)!;
        return (
          <span
            key={`${left}-${right}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded bg-white px-1 font-mono text-xs dark:bg-neutral-900"
            style={{
              left: `${from.x * 0.6 + to.x * 0.4}%`,
              top: `${from.y * 0.6 + to.y * 0.4}%`,
            }}
          >
            {weight}
          </span>
        );
      })}
      {nodes.map((node) => (
        <span
          key={node.id}
          className={`absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border font-mono text-xs font-semibold sm:size-10 ${node.state === "active" ? "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100" : node.state === "marked" ? "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100" : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"}`}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          {node.label}
        </span>
      ))}
    </div>
  );
}

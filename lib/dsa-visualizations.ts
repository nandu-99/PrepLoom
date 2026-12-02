/** Add published lessons here to expose them in the workspace navigation. */
export const dsaVisualizationGroups = [
  {
    title: "Searching",
    lessons: [
      {
        title: "Binary search",
        href: "/dsa/visualizations/binary-search",
      },
      { title: "Linear search", href: "/dsa/visualizations/linear-search" },
    ],
  },
  {
    title: "Sorting",
    lessons: [
      { title: "Bubble sort", href: "/dsa/visualizations/bubble-sort" },
      { title: "Selection sort", href: "/dsa/visualizations/selection-sort" },
      { title: "Insertion sort", href: "/dsa/visualizations/insertion-sort" },
      { title: "Merge sort", href: "/dsa/visualizations/merge-sort" },
      { title: "Quick sort", href: "/dsa/visualizations/quick-sort" },
    ],
  },
  {
    title: "Graphs",
    lessons: [
      {
        title: "Breadth-first search",
        href: "/dsa/visualizations/breadth-first-search",
      },
      {
        title: "Depth-first search",
        href: "/dsa/visualizations/depth-first-search",
      },
      {
        title: "Dijkstra’s shortest path",
        href: "/dsa/visualizations/dijkstra",
      },
    ],
  },
];

export const firstDsaVisualization = dsaVisualizationGroups[0].lessons[0].href;

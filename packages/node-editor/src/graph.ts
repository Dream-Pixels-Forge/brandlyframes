/**
 * @brandlyframes/node-editor — graph model [BF-529]
 *
 * Pure, immutable, React-free graph model for the visual node editor.
 * Nodes have typed ports (audio / spectrum / color / output); edges connect
 * an output port to a compatible input port. All operations return a new
 * graph (immutable) and are deterministic: same inputs → same output.
 * No Math.random, no wall clock.
 */

export type PortType = 'audio' | 'spectrum' | 'color' | 'output';

export interface NodePort {
  readonly id: string;
  readonly name: string;
  readonly type: PortType;
  readonly direction: 'input' | 'output';
}

export interface Node {
  readonly id: string;
  readonly type: string;
  readonly x: number;
  readonly y: number;
  readonly ports: readonly NodePort[];
}

export interface Edge {
  readonly id: string;
  readonly sourceNode: string;
  readonly sourcePort: string;
  readonly targetNode: string;
  readonly targetPort: string;
}

export interface Graph {
  readonly nodes: readonly Node[];
  readonly edges: readonly Edge[];
}

/** Create a new graph with a single node. */
export const createGraph = (): Graph => ({ nodes: [], edges: [] });

/** Add a node to the graph. Throws on duplicate id. */
export const addNode = (graph: Graph, node: Node): Graph => {
  if (graph.nodes.some((n) => n.id === node.id)) {
    throw new Error(`Node "${node.id}" already exists`);
  }
  return { nodes: [...graph.nodes, node], edges: graph.edges };
};

/** Remove a node and all edges touching it. */
export const removeNode = (graph: Graph, nodeId: string): Graph => {
  return {
    nodes: graph.nodes.filter((n) => n.id !== nodeId),
    edges: graph.edges.filter((e) => e.sourceNode !== nodeId && e.targetNode !== nodeId),
  };
};

/** Move a node to a new position. Throws if unknown id. */
export const moveNode = (graph: Graph, nodeId: string, x: number, y: number): Graph => {
  const node = graph.nodes.find((n) => n.id === nodeId);
  if (!node) {
    throw new Error(`Unknown node "${nodeId}"`);
  }
  return {
    nodes: graph.nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n)),
    edges: graph.edges,
  };
};

/** Add an edge. Throws if the connection is invalid (see isValidConnection). */
export const addEdge = (graph: Graph, edge: Edge): Graph => {
  if (!isValidConnection(graph, edge)) {
    throw new Error(`Invalid edge: ${edge.sourceNode}:${edge.sourcePort} → ${edge.targetNode}:${edge.targetPort}`);
  }
  if (graph.edges.some((e) => e.id === edge.id)) {
    throw new Error(`Edge "${edge.id}" already exists`);
  }
  return { nodes: graph.nodes, edges: [...graph.edges, edge] };
};

/** Remove an edge by id. No-op if unknown. */
export const removeEdge = (graph: Graph, edgeId: string): Graph => {
  return { nodes: graph.nodes, edges: graph.edges.filter((e) => e.id !== edgeId) };
};

/**
 * Validate a candidate edge: ports exist, directions are output→input,
 * types match, no self-loop on the same port, and no cycle (the target
 * node must not transitively reach the source node through existing edges).
 */
export const isValidConnection = (
  graph: Graph,
  edge: Pick<Edge, 'sourceNode' | 'sourcePort' | 'targetNode' | 'targetPort'>,
): boolean => {
  const srcNode = graph.nodes.find((n) => n.id === edge.sourceNode);
  const tgtNode = graph.nodes.find((n) => n.id === edge.targetNode);
  if (!srcNode || !tgtNode) return false;

  const srcPort = srcNode.ports.find((p) => p.id === edge.sourcePort);
  const tgtPort = tgtNode.ports.find((p) => p.id === edge.targetPort);
  if (!srcPort || !tgtPort) return false;
  if (srcPort.direction !== 'output' || tgtPort.direction !== 'input') return false;
  if (srcPort.type !== tgtPort.type) return false;
  if (edge.sourceNode === edge.targetNode && edge.sourcePort === edge.targetPort) return false;

  // No cycles: target must not be able to reach source via existing edges.
  if (reaches(edge.targetNode, edge.sourceNode, graph.edges)) return false;
  return true;
};

/** Does `from` transitively reach `to` through existing edges? */
const reaches = (from: string, to: string, edges: readonly Edge[]): boolean => {
  const visited = new Set<string>();
  const stack = [from];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === to) return true;
    if (visited.has(node)) continue;
    visited.add(node);
    for (const edge of edges) {
      if (edge.sourceNode === node) stack.push(edge.targetNode);
    }
  }
  return false;
};

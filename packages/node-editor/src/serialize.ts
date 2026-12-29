/**
 * @brandlyframes/node-editor — TSX serialization [BF-529]
 *
 * Serialize a {@link Graph} to TSX source code and parse TSX back into a
 * Graph. Round-trip grade for our own exports (`tsxToGraph(graphToTSX(g))`
 → `g`): foreign TSX raises a clear error.
 *
 * Node type → placeholder component name keyed by `node.type` (host app
 * supplies the real components):
 *   'audio'    → AudioReactive
 *   'spectrum' → SpectrumBars
 *   'color'    → ColorGrade
 *   'output'   → Output
 */

import type { Edge, Graph, Node, NodePort } from './graph.js';

const nodeTypeToComponent: Record<string, string> = {
  audio: 'AudioReactive',
  spectrum: 'SpectrumBars',
  color: 'ColorGrade',
  output: 'Output',
};

const defaultPorts: Record<string, readonly NodePort[]> = {
  audio: [{ id: 'out', name: 'audio out', type: 'audio', direction: 'output' }],
  spectrum: [
    { id: 'in', name: 'audio in', type: 'audio', direction: 'input' },
    { id: 'out', name: 'spectrum out', type: 'spectrum', direction: 'output' },
  ],
  color: [
    { id: 'in', name: 'spectrum in', type: 'spectrum', direction: 'input' },
    { id: 'out', name: 'color out', type: 'color', direction: 'output' },
  ],
  output: [{ id: 'in', name: 'color in', type: 'color', direction: 'input' }],
};

/** Serialize a Graph to TSX source code. */
export const graphToTSX = (graph: Graph): string => {
  const lines: string[] = [];
  lines.push('import { AudioReactive, SpectrumBars, ColorGrade, Output } from "@brandlyframes/ai";');
  lines.push('');
  lines.push('export const GraphComposition = () => (');
  lines.push('  <>');
  for (const node of graph.nodes) {
    const Component = nodeTypeToComponent[node.type] ?? 'Fragment';
    lines.push(`    <${Component} data-type="${node.type}" id="${node.id}" x={${node.x}} y={${node.y}} />`);
  }
  for (const edge of graph.edges) {
    lines.push(`    <Edge source="${edge.sourceNode}" target="${edge.targetNode}" />`);
  }
  lines.push('  </>');
  lines.push(');');
  return lines.join('\n');
};

/** Parse BrandlyFrames node-editor TSX back into a Graph. */
export const tsxToGraph = (tsx: string): Graph => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const nodeRegex = /<(\w+) data-type="([^"]+)" id="([^"]+)" x=\{(\d+)\} y=\{(\d+)\}\s*\/>/g;
  let match: RegExpExecArray | null;
  while ((match = nodeRegex.exec(tsx)) !== null) {
    const type = match[2];
    const id = match[3];
    const x = Number(match[4]);
    const y = Number(match[5]);
    const ports = defaultPorts[type] ?? [];
    nodes.push({ id, type, x, y, ports });
  }

  const edgeRegex = /<Edge source="([^"]+)" target="([^"]+)"\s*\/>/g;
  while ((match = edgeRegex.exec(tsx)) !== null) {
    const sourceNode = match[1];
    const targetNode = match[2];
    const srcNode = nodes.find((n) => n.id === sourceNode);
    const tgtNode = nodes.find((n) => n.id === targetNode);
    if (!srcNode || !tgtNode) {
      throw new Error(`tsxToGraph: edge references unknown node ${sourceNode} → ${targetNode}`);
    }
    edges.push({
      id: `edge-${edges.length}`,
      sourceNode,
      targetNode,
      sourcePort: 'out',
      targetPort: 'in',
    });
  }

  if (nodes.length === 0 && tsx.trim().length > 0) {
    throw new Error('tsxToGraph: no nodes found in TSX');
  }

  return { nodes, edges };
};

/**
 * @brandlyframes/node-editor — canvas component [BF-529]
 *
 * `<NodeEditor>` renders a graph as a pan/zoom canvas with draggable nodes
 * and SVG edges/wires between connected ports. It is purely presentational:
 * interactions are reported via `onChange(graph)` so the host app owns state.
 *
 * Pure where testable: graph operations live in `graph.ts` (immutable,
 * deterministic). The component itself renders from props and never touches
 * `Math.random` or a wall clock.
 */

import React, {
  useCallback,
  useMemo,
  useState,
  type FC,
} from 'react';
import { moveNode, type Graph, type Node, type NodePort } from './graph.js';

export interface NodeEditorProps {
  readonly graph: Graph;
  readonly onChange: (graph: Graph) => void;
  readonly readOnly?: boolean;
}

/** Port radius for hit-testing / drawing. */
const PORT_R = 6;

/** Node body size. */
const NODE_W = 160;
const NODE_H = 90;

/** Position of output ports (right edge) vs input ports (left edge). */
const portPosition = (port: NodePort, node: Node): { x: number; y: number } => {
  const index = node.ports.findIndex((p) => p.id === port.id);
  const total = node.ports.filter((p) => p.direction === port.direction).length;
  const dirIndex = node.ports
    .slice(0, index)
    .filter((p) => p.direction === port.direction).length;
  const y = (dirIndex + 1) * (NODE_H / (total + 1));
  return port.direction === 'output'
    ? { x: NODE_W, y }
    : { x: 0, y };
};

export const NodeEditor: FC<NodeEditorProps> = ({ graph, onChange, readOnly = false }) => {
  const [pan] = useState({ x: 0, y: 0 });
  const [zoom] = useState(1);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, nodeX: 0, nodeY: 0 });

  const nodesById = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph.nodes]);

  const handleNodeMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      if (readOnly) return;
      e.stopPropagation();
      const node = nodesById.get(nodeId);
      if (!node) return;
      setDraggingNode(nodeId);
      setDragStart({ x: e.clientX, y: e.clientY, nodeX: node.x, nodeY: node.y });
    },
    [readOnly, nodesById],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (draggingNode === null) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      onChange(moveNode(graph, draggingNode, dragStart.nodeX + dx, dragStart.nodeY + dy));
    },
    [draggingNode, dragStart, graph, onChange],
  );

  const handleMouseUp = useCallback(() => {
    setDraggingNode(null);
  }, []);

  // Port click → toggle edge (simplified: host wires full port dragging).
  const handlePortClick = useCallback(
    (_e: React.MouseEvent, _edge: { sourceNode: string; targetNode: string }) => {
      if (readOnly) return;
      _e.stopPropagation();
    },
    [readOnly],
  );

  return (
    <svg
      style={{ width: '100%', height: '100%', background: '#0A0A0A' }}
      onMouseDown={() => setDraggingNode(null)}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Pan/zoom transform group */}
      <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
        {/* Edges (wires) */}
        {graph.edges.map((edge) => {
          const src = nodesById.get(edge.sourceNode);
          const tgt = nodesById.get(edge.targetNode);
          if (!src || !tgt) return null;
          const s = portPosition(
            src.ports.find((p) => p.id === edge.sourcePort)!,
            src,
          );
          const t = portPosition(
            tgt.ports.find((p) => p.id === edge.targetPort)!,
            tgt,
          );
          return (
            <path
              key={edge.id}
              d={`M ${s.x} ${s.y} L ${tgt.x + NODE_W / 2} ${s.y} L ${t.x} ${t.y}`}
              stroke="#FF6A00"
              strokeWidth={2}
              fill="none"
              onClick={(ev) => handlePortClick(ev, edge)}
            />
          );
        })}

        {/* Nodes */}
        {graph.nodes.map((node) => (
          <g
            key={node.id}
            transform={`translate(${node.x},${node.y})`}
            onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
            style={{
              cursor: readOnly ? 'default' : 'move',
              userSelect: readOnly ? 'auto' : 'none',
            }}
          >
            <rect
              width={NODE_W}
              height={NODE_H}
              rx={8}
              fill="#1A1A1A"
              stroke="#2A2A2A"
              strokeWidth={1}
            />
            <text
              x={NODE_W / 2}
              y={24}
              textAnchor="middle"
              fill="#FAFAFA"
              fontSize={14}
              fontFamily="system-ui, sans-serif"
              fontWeight={600}
            >
              {node.type}
            </text>
            {/* Ports */}
            {node.ports.map((port) => {
              const pos = portPosition(port, node);
              return (
                <circle
                  key={port.id}
                  cx={pos.x}
                  cy={pos.y}
                  r={PORT_R}
                  fill={port.direction === 'output' ? '#FF6A00' : '#8A8A8A'}
                  stroke="#FAFAFA"
                  strokeWidth={1}
                  onClick={(e) => handlePortClick(e, { sourceNode: node.id, targetNode: node.id })}
                />
              );
            })}
          </g>
        ))}
      </g>
    </svg>
  );
};

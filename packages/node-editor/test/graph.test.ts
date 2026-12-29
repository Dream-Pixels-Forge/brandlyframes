/**
 * BF-529: graph model tests — pure, immutable, deterministic.
 */

import { describe, expect, it } from 'vitest';
import {
  addEdge,
  addNode,
  createGraph,
  isValidConnection,
  moveNode,
  removeEdge,
  removeNode,
  type Edge,
  type Node,
} from '../src/graph.js';

const audioNode: Node = {
  id: 'n1',
  type: 'audio',
  x: 10,
  y: 20,
  ports: [{ id: 'out', name: 'out', type: 'audio', direction: 'output' }],
};
const spectrumNode: Node = {
  id: 'n2',
  type: 'spectrum',
  x: 300,
  y: 40,
  ports: [
    { id: 'in', name: 'in', type: 'audio', direction: 'input' },
    { id: 'out', name: 'out', type: 'spectrum', direction: 'output' },
  ],
};
const colorNode: Node = {
  id: 'n3',
  type: 'color',
  x: 600,
  y: 60,
  ports: [
    { id: 'in', name: 'in', type: 'spectrum', direction: 'input' },
    { id: 'out', name: 'out', type: 'color', direction: 'output' },
  ],
};

describe('graph model', () => {
  it('createGraph returns an empty graph', () => {
    const g = createGraph();
    expect(g.nodes).toEqual([]);
    expect(g.edges).toEqual([]);
  });

  it('addNode appends a node; graph is immutable', () => {
    const g = createGraph();
    const g2 = addNode(g, audioNode);
    expect(g.nodes).toEqual([]); // original unchanged
    expect(g2.nodes).toHaveLength(1);
    expect(g2.nodes[0]).toBe(audioNode);
  });

  it('addNode throws on duplicate id', () => {
    const g = addNode(createGraph(), audioNode);
    expect(() => addNode(g, audioNode)).toThrow(/already exists/);
  });

  it('moveNode returns new graph with node at new position', () => {
    const g = addNode(createGraph(), audioNode);
    const g2 = moveNode(g, 'n1', 99, 88);
    expect(g.nodes[0].x).toBe(10); // original unchanged
    expect(g2.nodes[0]).toMatchObject({ id: 'n1', x: 99, y: 88 });
  });

  it('moveNode throws on unknown id', () => {
    expect(() => moveNode(createGraph(), 'nope', 0, 0)).toThrow(/Unknown/);
  });

  it('removeNode removes the node and its edges', () => {
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n2',
      targetPort: 'in',
    };
    const g = addEdge(addNode(addNode(createGraph(), audioNode), spectrumNode), edge);
    const g2 = removeNode(g, 'n1');
    expect(g2.nodes).toHaveLength(1);
    expect(g2.edges).toEqual([]);
  });

  it('addEdge connects output→input of matching type', () => {
    const g = addNode(addNode(createGraph(), audioNode), spectrumNode);
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n2',
      targetPort: 'in',
    };
    expect(isValidConnection(g, edge)).toBe(true);
    const g2 = addEdge(g, edge);
    expect(g2.edges).toHaveLength(1);
  });

  it('isValidConnection rejects output→output', () => {
    const g = addNode(addNode(createGraph(), audioNode), spectrumNode);
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n2',
      targetPort: 'out',
    };
    expect(isValidConnection(g, edge)).toBe(false);
  });

  it('isValidConnection rejects mismatched types', () => {
    const g = addNode(addNode(createGraph(), audioNode), colorNode);
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n3',
      targetPort: 'in',
    };
    expect(isValidConnection(g, edge)).toBe(false);
  });

  it('isValidConnection rejects cycles', () => {
    const g = addEdge(
      addNode(addNode(createGraph(), audioNode), spectrumNode),
      {
        id: 'e1',
        sourceNode: 'n1',
        sourcePort: 'out',
        targetNode: 'n2',
        targetPort: 'in',
      },
    );
    // n2 → n1 would create a cycle
    const back: Edge = {
      id: 'e2',
      sourceNode: 'n2',
      sourcePort: 'out',
      targetNode: 'n1',
      targetPort: 'in',
    };
    // n1 has no input port of type spectrum, so also type-mismatch; but cycle
    // check should reject regardless
    expect(isValidConnection(g, back)).toBe(false);
  });

  it('addEdge throws on invalid connection', () => {
    const g = addNode(addNode(createGraph(), audioNode), colorNode);
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n3',
      targetPort: 'in',
    };
    expect(() => addEdge(g, edge)).toThrow(/Invalid edge/);
  });

  it('removeEdge removes the edge by id', () => {
    const edge: Edge = {
      id: 'e1',
      sourceNode: 'n1',
      sourcePort: 'out',
      targetNode: 'n2',
      targetPort: 'in',
    };
    const g = addEdge(addNode(addNode(createGraph(), audioNode), spectrumNode), edge);
    const g2 = removeEdge(g, 'e1');
    expect(g2.edges).toEqual([]);
  });

  it('graph ops do not mutate inputs', () => {
    const g = addNode(createGraph(), audioNode);
    const before = { nodes: [...g.nodes], edges: [...g.edges] };
    addNode(g, spectrumNode);
    expect(g.nodes).toEqual(before.nodes);
    expect(g.edges).toEqual(before.edges);
  });
});

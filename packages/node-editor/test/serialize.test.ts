/**
 * BF-529: TSX serialization tests — round-trip grade.
 */

import { describe, expect, it } from 'vitest';
import { graphToTSX, tsxToGraph } from '../src/serialize.js';
import { addEdge, addNode, createGraph } from '../src/graph.js';

const audioNode = {
  id: 'n1',
  type: 'audio' as const,
  x: 10,
  y: 20,
  ports: [{ id: 'out', name: 'out', type: 'audio' as const, direction: 'output' as const }],
};
const spectrumNode = {
  id: 'n2',
  type: 'spectrum' as const,
  x: 300,
  y: 40,
  ports: [
    { id: 'in', name: 'in', type: 'audio' as const, direction: 'input' as const },
    { id: 'out', name: 'out', type: 'spectrum' as const, direction: 'output' as const },
  ],
};

describe('serialize', () => {
  it('graphToTSX produces TSX with nodes and edges', () => {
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
    const tsx = graphToTSX(g);
    expect(tsx).toContain('AudioReactive');
    expect(tsx).toContain('SpectrumBars');
    expect(tsx).toContain('id="n1"');
    expect(tsx).toContain('id="n2"');
    expect(tsx).toContain('x={10}');
    expect(tsx).toContain('y={20}');
    expect(tsx).toContain('<Edge source="n1" target="n2"');
  });

  it('tsxToGraph parses our own export back into the graph (round-trip)', () => {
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
    const tsx = graphToTSX(g);
    const back = tsxToGraph(tsx);
    expect(back.nodes.map((n) => ({ id: n.id, type: n.type, x: n.x, y: n.y })))
      .toEqual([
        { id: 'n1', type: 'audio', x: 10, y: 20 },
        { id: 'n2', type: 'spectrum', x: 300, y: 40 },
      ]);
    expect(back.edges.map((e) => ({ source: e.sourceNode, target: e.targetNode })))
      .toEqual([{ source: 'n1', target: 'n2' }]);
  });

  it('tsxToGraph on empty TSX returns empty graph', () => {
    const back = tsxToGraph('');
    expect(back.nodes).toEqual([]);
    expect(back.edges).toEqual([]);
  });

  it('tsxToGraph throws on edge referencing unknown node', () => {
    expect(() => tsxToGraph('<Edge source="missing" target="also-missing" />')).toThrow(
      /unknown node/,
    );
  });

  it('graphToTSX is deterministic', () => {
    const g = addNode(createGraph(), audioNode);
    expect(graphToTSX(g)).toBe(graphToTSX(g));
  });
});

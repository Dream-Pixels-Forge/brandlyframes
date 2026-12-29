/**
 * @brandlyframes/node-editor — visual node editor [BF-529]
 *
 * Drag-drop graph canvas connecting audio → spectrum → color grade → output,
 * with TSX export (code stays source of truth). Pure graph model; React only
 * for the canvas rendering.
 */

export {
  type Edge,
  type Graph,
  type Node,
  type NodePort,
  type PortType,
  addEdge,
  addNode,
  createGraph,
  isValidConnection,
  moveNode,
  removeEdge,
  removeNode,
} from './graph.js';
export { graphToTSX, tsxToGraph } from './serialize.js';
export { NodeEditor, type NodeEditorProps } from './node-editor.js';

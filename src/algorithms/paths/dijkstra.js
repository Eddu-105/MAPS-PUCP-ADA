import {MinHeap} from './min-heap.js';
import {assertNode} from '../../graph/graph.js';
export function dijkstra(graph, origin, destination, closed = new Set()) {
  assertNode(graph, origin); assertNode(graph, destination);
  const distances = new Map([...graph.nodes.keys()].map(id => [id, Infinity]));
  const previous = new Map(), queue = new MinHeap();
  distances.set(origin, 0); queue.push(origin, 0);
  while (queue.size) {
    const {value: current, priority} = queue.pop();
    if (priority !== distances.get(current)) continue;
    if (current === destination) break;
    for (const arc of graph.adjacency.get(current)) {
      if (closed.has(arc.edgeId)) continue;
      const candidate = priority + arc.weight;
      if (candidate < distances.get(arc.to)) {
        distances.set(arc.to, candidate); previous.set(arc.to, {node:current, edgeId:arc.edgeId});
        queue.push(arc.to, candidate);
      }
    }
  }
  const distance = distances.get(destination);
  if (!Number.isFinite(distance)) return {distance, nodes:[], edges:[]};
  const nodes = [destination], edges = [];
  for (let current = destination; current !== origin;) {
    const step = previous.get(current); edges.push(step.edgeId); nodes.push(step.node); current = step.node;
  }
  return {distance, nodes:nodes.reverse(), edges:edges.reverse()};
}

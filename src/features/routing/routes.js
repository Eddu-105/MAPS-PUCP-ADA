import {dijkstra} from '../../algorithms/paths/dijkstra.js';
export function calculateRoutes(graph, {origin,destination,closed}) {
  if (!origin || !destination) return null;
  return {current:dijkstra(graph,origin,destination,closed)};
}

import {dijkstra} from '../../algorithms/paths/dijkstra.js';
export function calculateRoute(graph, {origin,destination}) {
  // Sin ambos extremos confirmados no se calcula una ruta.
  return origin && destination ? dijkstra(graph,origin,destination) : null;
}

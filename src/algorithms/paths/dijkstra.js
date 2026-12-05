import {MinHeap} from './min-heap.js';
import {assertNode} from '../../graph/graph.js';

// Ruta mínima con pesos no negativos y cola de prioridad.
export function dijkstra(graph, origin, destination) {
  assertNode(graph, origin); assertNode(graph, destination);
  
  // El origen comienza en cero; las demás distancias, en infinito.
  const distances = new Map([...graph.nodes.keys()].map(id => [id, Infinity]));
  const previous = new Map(), queue = new MinHeap();
  distances.set(origin, 0); queue.push(origin, 0);

  while (queue.size) {
    const {value: current, priority} = queue.pop();
    // Descarta entradas antiguas cuando ya existe una distancia mejor.
    if (priority !== distances.get(current)) continue;
    if (current === destination) break;
    // Relajación: mejora la distancia del vecino y guarda su predecesor.
    for (const arc of graph.adjacency.get(current)) {
      const candidate = priority + arc.weight;
      if (candidate < distances.get(arc.to)) {
        distances.set(arc.to, candidate); previous.set(arc.to, {node:current, edgeId:arc.edgeId});
        queue.push(arc.to, candidate);
      }
    }
  }
  
  const distance = distances.get(destination);
    if (!Number.isFinite(distance)) return {distance, nodes:[], edges:[]};
    // Reconstruye el camino desde el destino y luego invierte el orden.
    const nodes = [destination], edges = [];
    for (let current = destination; current !== origin;) {
      const step = previous.get(current); edges.push(step.edgeId); nodes.push(step.node); current = step.node;
    }
    return {distance, nodes:nodes.reverse(), edges:edges.reverse()};
}

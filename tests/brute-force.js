// Solo para pruebas pequeñas: enumera TODOS los caminos simples, sin poda por distancia.
export function bruteForce(graph, origin, destination, closed = new Set()) {
  let distance = Infinity, paths = 0;
  const visited = new Set([origin]);
  function visit(current,cost) {
    if (current === destination) {paths++;distance = Math.min(distance,cost);return;}
    for (const arc of graph.adjacency.get(current)) {
      if (closed.has(arc.edgeId) || visited.has(arc.to)) continue;
      visited.add(arc.to);visit(arc.to,cost+arc.weight);visited.delete(arc.to);
    }
  }
  visit(origin,0);return {distance,paths};
}

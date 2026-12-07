export function floydWarshall(graph, closed = new Set()) {
  const ids = [...graph.nodes.keys()], index = new Map(ids.map((id,i) => [id,i]));
  const matrix = ids.map((_,i) => ids.map((_,j) => i === j ? 0 : Infinity));
  for (const [from, arcs] of graph.adjacency) for (const arc of arcs) {
    if (!closed.has(arc.edgeId)) {
      const i = index.get(from), j = index.get(arc.to);
      matrix[i][j] = Math.min(matrix[i][j], arc.weight);
    }
  }
  for (let k = 0; k < ids.length; k++) for (let i = 0; i < ids.length; i++) for (let j = 0; j < ids.length; j++) {
    matrix[i][j] = Math.min(matrix[i][j], matrix[i][k] + matrix[k][j]);
  }
  return {ids, matrix, distance(from,to) {
    if (!index.has(from) || !index.has(to)) throw new Error('Ubicación desconocida');
    return matrix[index.get(from)][index.get(to)];
  }};
}

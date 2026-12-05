// Construye una lista de adyacencia: cada nodo guarda sus vecinos y pesos.
export function buildGraph(data) {
  const nodes = new Map(), 
  edges = new Map(),
  adjacency = new Map();
  
  for (const node of data.nodes) {
    if (!node.id || nodes.has(node.id) || !Number.isFinite(node.x) || !Number.isFinite(node.y) || !node.name) throw new Error('Ubicación inválida o duplicada');
    nodes.set(node.id, {...node}); adjacency.set(node.id, []);
  }
  
  for (const edge of data.edges) {
    if (!edge.id || edges.has(edge.id) || !nodes.has(edge.from) || !nodes.has(edge.to) || !Number.isFinite(edge.distance) || edge.distance < 0) throw new Error('Tramo inválido o duplicado');
    edges.set(edge.id, {...edge});
    adjacency.get(edge.from).push({to:edge.to, edgeId:edge.id, weight:edge.distance});
    // Un sendero bidireccional agrega también la conexión inversa.
    if (edge.bidirectional !== false) adjacency.get(edge.to).push({to:edge.from, edgeId:edge.id, weight:edge.distance});
  }

  return {nodes, edges, adjacency};
}

export function assertNode(graph, id) { if (!graph.nodes.has(id)) throw new Error(`Ubicación desconocida: ${id}`); }

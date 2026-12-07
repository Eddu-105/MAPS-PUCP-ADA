// Semilla fija y aristas largas: la distancia mínima conocida es |origen-destino|.
export function syntheticGraph(size, seed = 20261206) {
  let state = seed;
  const random = () => {state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296;};
  const nodes = Array.from({length:size}, (_,i) => ({id:String(i), name:`Ubicación ${i}`, x:i, y:0, type:'location'}));
  const edges = [];
  const add = (a,b,distance) => edges.push({id:`E${edges.length}`,from:String(a),to:String(b),distance,bidirectional:true});
  for (let i=1;i<size;i++) add(i-1,i,1);
  add(0,size-1,size+10);
  for (let i=0;i<2*size;i++) {
    const a=Math.floor(random()*size), b=(a+1+Math.floor(random()*(size-1)))%size;
    add(a,b,Math.abs(a-b)+5);
  }
  const catalog = nodes.map(node => ({id:node.id,key:`ubicacion ${String(Math.floor(random()*size)).padStart(6,'0')}`}));
  return {nodes,edges,catalog};
}

export function validateRoute(graph,result,from,to,closed=new Set()) {
  if (result.nodes[0]!==from || result.nodes.at(-1)!==to || result.edges.length!==result.nodes.length-1) throw new Error('Recorrido incompleto');
  let sum=0;
  result.edges.forEach((id,i) => {
    const edge=graph.edges.get(id),a=result.nodes[i],b=result.nodes[i+1];
    if (!edge || closed.has(id) || !(edge.from===a && edge.to===b || edge.bidirectional!==false && edge.to===a && edge.from===b)) throw new Error('Tramo inválido');
    sum+=edge.distance;
  });
  if (sum!==result.distance) throw new Error('Distancia inconsistente');
}

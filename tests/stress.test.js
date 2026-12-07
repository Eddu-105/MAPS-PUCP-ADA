import test from 'node:test';
import assert from 'node:assert/strict';
import {buildGraph} from '../src/graph/graph.js';
import {dijkstra} from '../src/algorithms/paths/dijkstra.js';
import {syntheticGraph,validateRoute} from '../scripts/lib/synthetic.js';

for(const size of [100,500,1000,5000]) test(`Volumen: ${size} nodos y ${size*3} tramos`,()=>{
  const data=syntheticGraph(size),graph=buildGraph(data);
  assert.equal(graph.nodes.size,size);assert.equal(graph.edges.size,size*3);
  for(const [a,b] of [['0',String(size-1)],[String(size-1),'0'],[String(Math.floor(size/3)),String(Math.floor(size*2/3))]]) {
    const route=dijkstra(graph,a,b);assert.equal(route.distance,Math.abs(Number(a)-Number(b)));validateRoute(graph,route,a,b);
  }
  const closed=new Set(data.edges.map(e=>e.id));
  assert.equal(dijkstra(graph,'0',String(size-1),closed).distance,Infinity);
  assert.equal(dijkstra(graph,'0','0',closed).distance,0);
});

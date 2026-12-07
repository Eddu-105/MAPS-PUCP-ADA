import {performance} from 'node:perf_hooks';
import {buildGraph} from '../../src/graph/graph.js';
import {dijkstra} from '../../src/algorithms/paths/dijkstra.js';
import {floydWarshall} from '../../src/algorithms/paths/floyd-warshall.js';
import {mergeSort,quickSort,compareKeys} from '../../src/algorithms/search/sorts.js';
import {prefixSearch} from '../../src/algorithms/search/prefix.js';
import {syntheticGraph,validateRoute} from './synthetic.js';

const [algorithm,sizeText]=process.argv.slice(2), size=Number(sizeText);
const raw=syntheticGraph(size), graph=buildGraph(raw), sorted=mergeSort(raw.catalog);
const queries=Array.from({length:10},(_,i)=>[String(Math.floor(i*size/10)),String(size-1-Math.floor(i*size/20))]);
const operations=algorithm==='dijkstra' ? 10 : algorithm==='prefix' ? 100 : 1;
let output;
function run() {
  if (algorithm==='graph') return buildGraph(raw);
  if (algorithm==='dijkstra') return queries.map(([a,b])=>dijkstra(graph,a,b));
  if (algorithm==='floyd') return floydWarshall(graph);
  if (algorithm==='merge') return mergeSort(raw.catalog);
  if (algorithm==='quick') return quickSort(raw.catalog);
  if (algorithm==='prefix') return Array.from({length:100},(_,i)=>prefixSearch(sorted,`ubicacion ${String(Math.floor(i*size/100)).padStart(6,'0')}`));
  throw new Error('Algoritmo desconocido');
}
function verify(result) {
  if (algorithm==='dijkstra') result.forEach((route,i)=>{
    const [a,b]=queries[i];if(route.distance!==Math.abs(Number(a)-Number(b))) throw new Error('Mínimo incorrecto');
    validateRoute(graph,route,a,b);
  });
  if (algorithm==='floyd') for(const [a,b] of queries) if(result.distance(a,b)!==Math.abs(Number(a)-Number(b))) throw new Error('Floyd incorrecto');
  if (algorithm==='merge' || algorithm==='quick') {
    const expected=[...raw.catalog].sort(compareKeys);
    if(JSON.stringify(result)!==JSON.stringify(expected)) throw new Error('Orden incorrecto');
  }
  if (algorithm==='prefix') result.forEach((items,i)=>{
    const prefix=`ubicacion ${String(Math.floor(i*size/100)).padStart(6,'0')}`;
    if(JSON.stringify(items)!==JSON.stringify(sorted.filter(item=>item.key.startsWith(prefix)))) throw new Error('Prefijo incorrecto');
  });
  if (algorithm==='graph' && (result.nodes.size!==size || result.edges.size!==raw.edges.length)) throw new Error('Grafo incompleto');
}
verify(run()); // Calentamiento; no se incluye en las mediciones.
const samples=[];
for(let repetition=0;repetition<5;repetition++) {
  output=null;global.gc?.();
  const before=process.memoryUsage(), start=performance.now();
  output=run();
  const elapsedMs=performance.now()-start, after=process.memoryUsage();
  verify(output); // La comprobación se realiza fuera del tiempo medido.
  samples.push({elapsedMs,heapUsedAfterBytes:after.heapUsed,heapDeltaBytes:after.heapUsed-before.heapUsed,rssAfterBytes:after.rss});
}
process.stdout.write(JSON.stringify({algorithm,size,edges:raw.edges.length,operations,samples,status:'passed'}));

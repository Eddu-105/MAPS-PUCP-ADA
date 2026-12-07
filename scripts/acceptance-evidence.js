import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {buildGraph} from '../src/graph/graph.js';
import {dijkstra} from '../src/algorithms/paths/dijkstra.js';
import {validateRoute} from './lib/synthetic.js';

const graph=buildGraph(JSON.parse(await readFile(new URL('../data/campus.json',import.meta.url),'utf8')));
const origin='eeggcc',destination='biblioteca',cases=[];
function record(id,name,input,expected,calculate) {
  let obtained,error=null;
  try {obtained=calculate();assert.deepEqual(obtained,expected);} catch(reason) {error=reason.message;process.exitCode=1;}
  cases.push({id,name,input,expected,obtained,status:error?'failed':'passed',error,screenshot:`docs/evidence/${id}.png`});
  console.log(`${id} ${error?'FAIL':'PASS'} · ${name} · esperado=${JSON.stringify(expected)} · obtenido=${JSON.stringify(obtained)}`);
}
function route(closed) {
  const result=dijkstra(graph,origin,destination,closed);
  if(Number.isFinite(result.distance)) validateRoute(graph,result,origin,destination,closed);
  else assert.deepEqual([result.nodes,result.edges],[[],[]]);
  return result;
}
record('CP-01','Ruta normal',{origin,destination,closed:[]},{distance:215,pathValid:true},()=>({distance:route(new Set()).distance,pathValid:true}));
record('CP-02','Desvío por cierre T05',{origin,destination,closed:['T05']},{distance:500,pathValid:true},()=>({distance:route(new Set(['T05'])).distance,pathValid:true}));
record('CP-03','Cierres simultáneos T05 y T18',{origin,destination,closed:['T05','T18']},{distance:710,pathValid:true},()=>({distance:route(new Set(['T05','T18'])).distance,pathValid:true}));
record('CP-04','Destino aislado',{origin,destination,closed:['T04']},{distance:'Sin conexión',nodes:0,edges:0},()=>{
  const result=route(new Set(['T04']));assert.equal(result.distance,Infinity);
  return {distance:'Sin conexión',nodes:result.nodes.length,edges:result.edges.length};
});
record('CP-05','Reapertura, restablecimiento e identidad',{origin,destination,steps:['cerrar T04','reabrir T04','cerrar T05','restablecer','igualar extremos']},{reopenedDistance:215,resetDistance:215,samePointDistance:0,closedAfterReset:0},()=>{
  const closed=new Set(['T04']);closed.delete('T04');const reopenedDistance=route(closed).distance;
  closed.add('T05');closed.clear();const resetDistance=route(closed).distance;
  return {reopenedDistance,resetDistance,samePointDistance:dijkstra(graph,origin,origin,closed).distance,closedAfterReset:closed.size};
});
const report={generatedAt:new Date().toISOString(),command:'npm run evidence:cases',graph:{nodes:graph.nodes.size,edges:graph.edges.size},status:cases.every(c=>c.status==='passed')?'passed':'failed',cases};
await mkdir(new URL('../data/evidence/',import.meta.url),{recursive:true});
await mkdir(new URL('../docs/evidence/',import.meta.url),{recursive:true});
await writeFile(new URL('../data/evidence/acceptance.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
await writeFile(new URL('../docs/evidence/cases-results.txt',import.meta.url),cases.map(c=>`${c.id} ${c.status.toUpperCase()} | esperado: ${JSON.stringify(c.expected)} | obtenido: ${JSON.stringify(c.obtained)}`).join('\n')+'\n');

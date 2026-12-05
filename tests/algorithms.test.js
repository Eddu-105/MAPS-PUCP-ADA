import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildGraph} from '../src/graph/graph.js';
import {MinHeap} from '../src/algorithms/paths/min-heap.js';
import {dijkstra} from '../src/algorithms/paths/dijkstra.js';
import {normalize,createCatalog} from '../src/features/locations/catalog.js';
import {calculateRoute} from '../src/features/routing/routes.js';
import {mergeSort, compareKeys} from '../src/algorithms/search/sorts.js';
import {lowerBound, prefixSearch} from '../src/algorithms/search/prefix.js';
const data = JSON.parse(await readFile(new URL('../data/campus.json',import.meta.url),'utf8'));
const graph = buildGraph(data);
function validatePath(g,result,from,to) {
  assert.equal(result.nodes[0],from);assert.equal(result.nodes.at(-1),to);
  assert.equal(result.edges.length,result.nodes.length-1);
  let sum=0;
  result.edges.forEach((id,i) => {
    const edge=g.edges.get(id),a=result.nodes[i],b=result.nodes[i+1];
    assert.ok(edge.from===a && edge.to===b || edge.bidirectional!==false && edge.from===b && edge.to===a);
    sum+=edge.distance;
  });
  assert.equal(sum,result.distance);
}
test('Montículo: prioridades, empates, vacío e inserciones intercaladas',() => {
  const heap=new MinHeap();for(const n of [8,1,9,0,1,4,2]) heap.push(n,n);
  assert.deepEqual(Array.from({length:7},()=>heap.pop().priority),[0,1,1,2,4,8,9]);assert.equal(heap.pop(),undefined);
  heap.push('a',4);heap.push('b',2);assert.equal(heap.pop().value,'b');heap.push('c',0);assert.equal(heap.pop().value,'c');assert.equal(heap.pop().value,'a');
});
test('Grafo: validación de identificadores, extremos y pesos',() => {
  assert.throws(()=>buildGraph({...data,nodes:[...data.nodes,data.nodes[0]]}));
  assert.throws(()=>buildGraph({...data,edges:[{...data.edges[0],distance:-1}]}));
  assert.throws(()=>buildGraph({...data,edges:[{...data.edges[0],to:'inexistente'}]}));
  assert.throws(()=>dijkstra(graph,'inexistente','biblioteca'));
});
test('Dijkstra: mejora de prioridades, peso cero, dirección, empate y destino sin conexión',() => {
  const nodes=['a','b','c','d','z'].map((id,i)=>({id,name:id,x:i,y:0}));
  const edges=[['ab','a','b',9],['ac','a','c',2],['cb','c','b',0],['bd','b','d',3],['cd','c','d',3]].map(([id,from,to,distance])=>({id,from,to,distance,bidirectional:false}));
  const g=buildGraph({nodes,edges}), result=dijkstra(g,'a','d');
  assert.equal(result.distance,5);validatePath(g,result,'a','d');
  assert.equal(dijkstra(g,'a','b').distance,2);
  assert.deepEqual(dijkstra(g,'a','z'),{distance:Infinity,nodes:[],edges:[]});
  assert.equal(dijkstra(g,'d','a').distance,Infinity);
});
test('Rutas: demostración inicial, selección incompleta e identidad',() => {
  const state={origin:'eeggcc',destination:'biblioteca'};
  const route=calculateRoute(graph,state);assert.equal(route.distance,215);validatePath(graph,route,state.origin,state.destination);
  assert.equal(calculateRoute(graph,{...state,origin:null}),null);
  assert.equal(calculateRoute(graph,{...state,destination:null}),null);
  assert.deepEqual(calculateRoute(graph,{origin:'eeggcc',destination:'eeggcc'}),{distance:0,nodes:['eeggcc'],edges:[]});
});
test('Sector central: destinos, senderos y conectividad',() => {
  const locations=data.nodes.filter(n=>n.type==='location');
  assert.equal(locations.length,14);assert.equal(graph.edges.size,30);
  for(const node of locations) {
    const result=dijkstra(graph,'principal',node.id);
    assert.ok(Number.isFinite(result.distance));validatePath(graph,result,'principal',node.id);
  }
  for(const [a,b] of [['aulario','arte'],['quimica','derecho'],['principal','biblioteca-cia']]) {
    const result=dijkstra(graph,a,b);assert.ok(result.edges.length>1);validatePath(graph,result,a,b);
  }
});
test('Catálogo ordenado y búsqueda binaria: mayúsculas, tildes, vacío y sin coincidencias',() => {
  const catalog=createCatalog(data.nodes);
  for(let i=1;i<catalog.entries.length;i++) assert.ok(compareKeys(catalog.entries[i-1],catalog.entries[i])<=0);
  assert.equal(normalize('  QUÍMICA  '),'quimica');
  assert.deepEqual(catalog.suggest('SECCIÓN QUÍ'),catalog.suggest('seccion qui'));
  assert.equal(catalog.suggest('SECCIÓN QUÍ')[0].id,'quimica');
  assert.equal(catalog.suggest(' BIBLIÓTECA ').length,2);
  assert.deepEqual(catalog.suggest('zzzz'),[]);assert.equal(catalog.suggest('').length,14);
  assert.ok(catalog.suggest('').every(n=>n.type==='location'));
});

test('MergeSort: orden correcto, estabilidad y entrada sin mutaciones',() => {
  let seed=20261201;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const inputs=[[],['a'],['z','b','a'],['a','b','z'],['Á','a','A','b'],Array(100).fill('igual')];
  for(let n=0;n<30;n++) inputs.push(Array.from({length:n*7},()=>String(Math.floor(random()*15))));
  for(const names of inputs) {
    const entries=names.map((name,id)=>({id,key:normalize(name)}));
    const original=structuredClone(entries);
    const expected=[...entries].sort(compareKeys);
    assert.deepEqual(mergeSort(entries),expected);
    assert.deepEqual(entries,original);
  }
});

test('Búsqueda binaria: primera posición, duplicados, extremos y bloque de coincidencias',() => {
  const sorted=['a','ab','ab','abc','b'].map(key=>({key}));
  assert.equal(lowerBound(sorted,'ab'),1);
  assert.equal(lowerBound(sorted,''),0);
  assert.equal(lowerBound(sorted,'z'),5);
  assert.equal(lowerBound([],''),0);
  assert.deepEqual(prefixSearch(sorted,'ab'),sorted.slice(1,4));
  assert.deepEqual(prefixSearch(sorted,'ac'),[]);
  assert.deepEqual(prefixSearch([],''),[]);
  assert.deepEqual(prefixSearch(sorted,''),sorted);
});

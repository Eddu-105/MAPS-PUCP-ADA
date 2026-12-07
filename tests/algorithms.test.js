import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildGraph} from '../src/graph/graph.js';
import {MinHeap} from '../src/algorithms/paths/min-heap.js';
import {dijkstra} from '../src/algorithms/paths/dijkstra.js';
import {floydWarshall} from '../src/algorithms/paths/floyd-warshall.js';
import {mergeSort,quickSort} from '../src/algorithms/search/sorts.js';
import {lowerBound,prefixSearch} from '../src/algorithms/search/prefix.js';
import {normalize,createCatalog} from '../src/features/locations/catalog.js';
import {calculateRoutes} from '../src/features/routing/routes.js';
import {bruteForce} from './brute-force.js';
const data = JSON.parse(await readFile(new URL('../data/campus.json',import.meta.url),'utf8'));
const graph = buildGraph(data);
function validatePath(g,result,a,b,closed) {
  if (!Number.isFinite(result.distance)) {assert.deepEqual(result.nodes,[]);assert.deepEqual(result.edges,[]);return;}
  assert.equal(result.nodes[0],a);assert.equal(result.nodes.at(-1),b);assert.equal(result.edges.length,result.nodes.length-1);
  let sum = 0;
  result.edges.forEach((id,i) => {assert.ok(!closed.has(id));const edge = g.edges.get(id), from = result.nodes[i],to = result.nodes[i+1];assert.ok(edge.from === from && edge.to === to || edge.bidirectional !== false && edge.from === to && edge.to === from);sum += edge.distance;});
  assert.equal(sum,result.distance);
}
test('Montículo: prioridades, empates, vaciado e intercalado',() => {
  const heap = new MinHeap();for (const n of [8,1,9,0,1,4,2]) heap.push(n,n);
  assert.deepEqual(Array.from({length:7},() => heap.pop().priority),[0,1,1,2,4,8,9]);assert.equal(heap.pop(),undefined);
  heap.push('a',4);heap.push('b',2);assert.equal(heap.pop().value,'b');heap.push('c',0);assert.equal(heap.pop().value,'c');assert.equal(heap.pop().value,'a');
});
test('Grafo: rechaza duplicados, pesos negativos y extremos inexistentes',() => {
  assert.throws(() => buildGraph({...data,nodes:[...data.nodes,data.nodes[0]]}));
  assert.throws(() => buildGraph({...data,edges:[{...data.edges[0],distance:-1}]}));
  assert.throws(() => buildGraph({...data,edges:[{...data.edges[0],to:'inexistente'}]}));
  assert.throws(() => dijkstra(graph,'inexistente','biblioteca'));
});
test('Aceptación: ruta, desvío, cierres múltiples, aislamiento, reapertura e identidad',() => {
  const state = {origin:'eeggcc',destination:'biblioteca',closed:new Set()};
  let r = calculateRoutes(graph,state);assert.equal(r.current.distance,215);
  state.closed.add('T05');r = calculateRoutes(graph,state);assert.equal(r.current.distance,500);validatePath(graph,r.current,state.origin,state.destination,state.closed);
  state.closed.add('T18');r = calculateRoutes(graph,state);assert.ok(r.current.distance>500);validatePath(graph,r.current,state.origin,state.destination,state.closed);
  state.closed.add('T04');r = calculateRoutes(graph,state);assert.equal(r.current.distance,Infinity);assert.deepEqual(r.current.edges,[]);
  state.closed.delete('T04');assert.ok(Number.isFinite(calculateRoutes(graph,state).current.distance));
  state.closed.clear();assert.equal(calculateRoutes(graph,state).current.distance,215);
  state.destination = state.origin;r = calculateRoutes(graph,state);assert.equal(r.current.distance,0);assert.deepEqual(r.current.nodes,['eeggcc']);
  assert.equal(calculateRoutes(graph,{...state,origin:null}),null);
});
test('Cierre bidireccional e igual origen/destino aislado',() => {
  const closed = new Set(['T04']);assert.equal(dijkstra(graph,'biblioteca','eeggcc',closed).distance,Infinity);assert.equal(dijkstra(graph,'eeggcc','biblioteca',closed).distance,Infinity);
  assert.equal(dijkstra(graph,'biblioteca','biblioteca',closed).distance,0);
});
test('Campus: todos los pares, escenarios fijos idénticos para Dijkstra y Floyd',() => {
  for (const closed of [new Set(),new Set(['T05']),new Set(['T05','T18']),new Set(['T04']),new Set(data.edges.map(e => e.id))]) {
    const floyd = floydWarshall(graph,closed);
    for (const a of graph.nodes.keys()) for (const b of graph.nodes.keys()) {const r = dijkstra(graph,a,b,closed);assert.equal(r.distance,floyd.distance(a,b));validatePath(graph,r,a,b,closed);}
  }
});
test('Fuerza bruta: 32 grafos pequeños reproducibles, empates, arcos dirigidos y peso cero',() => {
  let seed = 20261130;const random = () => {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  for (let sample=0;sample<32;sample++) {
    const nodes = Array.from({length:6},(_,i) => ({id:String(i),name:String(i),x:i,y:0}));const edges=[];
    for (let a=0;a<6;a++) for (let b=a+1;b<6;b++) if (random()<.5) edges.push({id:`${a}-${b}`,from:String(a),to:String(b),distance:Math.floor(random()*5),bidirectional:random()>.3});
    const g=buildGraph({nodes,edges}),closed=new Set(edges.filter(() => random()<.25).map(e=>e.id));
    for (const scenario of [new Set(),closed]) {
      const floyd=floydWarshall(g,scenario);
      for (const a of g.nodes.keys()) for (const b of g.nodes.keys()) {const r=dijkstra(g,a,b,scenario),brute=bruteForce(g,a,b,scenario);assert.equal(r.distance,brute.distance);assert.equal(floyd.distance(a,b),brute.distance);validatePath(g,r,a,b,scenario);}
    }
  }
});
test('Ordenamientos: misma entrada, duplicados, vacíos, orden inverso y sin mutación',() => {
  for (const keys of [[],['x'],['á','a','A','b','a'],Array.from({length:200},(_,i)=>String(200-i)),Array(150).fill('igual')]) {
    const input=keys.map((name,id)=>({id,key:normalize(name)})),snapshot=structuredClone(input);
    const merge=mergeSort(input),quick=quickSort(input);assert.deepEqual(merge,quick);assert.deepEqual(input,snapshot);
    for (let i=1;i<merge.length;i++) assert.ok(merge[i-1].key<=merge[i].key);
  }
});
test('Prefijos: primera coincidencia, mayúsculas, tildes, vacíos y sin coincidencias',() => {
  const c=createCatalog(data.nodes);assert.ok(c.agree);assert.deepEqual(c.suggest('SECCIÓN QUÍ'),c.suggest('seccion qui'));assert.equal(c.suggest('SECCIÓN QUÍ')[0].id,'quimica');
  assert.equal(c.suggest('  BIBLIÓTECA ').length,2);assert.deepEqual(c.suggest('zzzz'),[]);assert.equal(c.suggest('').length,49);
  const items=['a','ab','ab','abc','b'].map(key=>({key}));assert.equal(lowerBound(items,'ab'),1);assert.equal(prefixSearch(items,'ab').length,3);assert.equal(lowerBound([],''),0);assert.equal(lowerBound(items,'z'),5);
});
test('Cobertura del plano completo: letras, 17 espacios, puertas y conexiones entre extremos',() => {
  const locations=data.nodes.filter(n=>n.type==='location'), codes=new Set(locations.map(n=>n.code));
  assert.equal(locations.length,49);assert.equal(graph.edges.size,88);
  for(const code of ['A','B','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','U','V','X','Y','Z']) assert.ok(codes.has(code),code);
  for(let code=1;code<=17;code++) assert.ok(codes.has(String(code)),String(code));
  for(const code of ['P1','P2','P3','P4','P5','V1','V2']) assert.ok(codes.has(code),code);
  for(const node of locations) {const route=dijkstra(graph,'principal',node.id);assert.ok(Number.isFinite(route.distance),node.name);validatePath(graph,route,'principal',node.id,new Set());}
  for(const [a,b] of [['puerta-urubamba','escenicas'],['cetam','puerta-ocho'],['aulas-c','ceprepuc']]) {
    const base=dijkstra(graph,a,b);assert.ok(base.edges.length>3);const closed=new Set([base.edges.find(id=>['T31','T32','T33','T34','T35','T36','T37','T38','T39','T40','T41','T42','T43','T44','T45','T46','T47','T48','T49','T50'].includes(id))]);
    assert.ok(!closed.has(undefined));const alternative=dijkstra(graph,a,b,closed);assert.ok(Number.isFinite(alternative.distance));validatePath(graph,alternative,a,b,closed);
  }
});

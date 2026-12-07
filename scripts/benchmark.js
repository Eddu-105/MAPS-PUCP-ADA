import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import os from 'node:os';

const exec=promisify(execFile), output=new URL('../data/evidence/',import.meta.url);
const labels={graph:'Construcción del grafo',dijkstra:'Dijkstra',floyd:'Floyd–Warshall',merge:'MergeSort',quick:'QuickSort',prefix:'Búsqueda por prefijo'};
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const rows=[];
for(const size of [100,500,1000,5000]) for(const algorithm of Object.keys(labels)) {
  if(algorithm==='floyd' && size>500) {
    rows.push({algorithm,label:labels[algorithm],size,edges:size*3,status:'skipped',reason:'Límite declarado: Floyd–Warshall se mide hasta 500 nodos por su costo O(V³).'});
    continue;
  }
  const {stdout}=await exec(process.execPath,['--expose-gc',fileURLToPath(new URL('./lib/benchmark-worker.js',import.meta.url)),algorithm,String(size)],{timeout:60000,maxBuffer:1024*1024,windowsHide:true});
  const row=JSON.parse(stdout);
  rows.push({...row,label:labels[algorithm],medianMs:median(row.samples.map(s=>s.elapsedMs)),medianHeapUsedBytes:median(row.samples.map(s=>s.heapUsedAfterBytes)),medianHeapDeltaBytes:median(row.samples.map(s=>s.heapDeltaBytes)),medianRssBytes:median(row.samples.map(s=>s.rssAfterBytes))});
  console.log(`${labels[algorithm]} · n=${size}: ${rows.at(-1).medianMs.toFixed(3)} ms · ${row.status}`);
}
const report={generatedAt:new Date().toISOString(),environment:{node:process.version,platform:os.platform(),architecture:os.arch(),cpu:os.cpus()[0]?.model,logicalCpus:os.cpus().length},method:{seed:20261206,warmups:1,repetitions:5,timer:'performance.now() en procesos Node aislados por algoritmo y tamaño',timeUnit:'ms por lote: 10 rutas Dijkstra, 100 consultas de prefijo o una ejecución del resto',memory:'Medianas de heapUsed y RSS totales del proceso inmediatamente después de la operación. No son memoria exclusiva del algoritmo ni memoria pico. heapDelta es la diferencia antes/después, puede incluir GC.',scope:'Generación de entradas, preparación del grafo y verificaciones fuera del cronómetro. Construcción del grafo se mide como operación separada. Mismos datos y semilla por tamaño; resultados contrastados con distancias analíticas y orden esperado.',limitations:'Un equipo, grafos dispersos sintéticos y catálogos seudoaleatorios; no representa todos los casos ni un benchmark del DOM. No comparar directamente lotes con distinta cantidad de operaciones. Fuerza bruta se limita a grafos pequeños de pruebas.'},rows};
await mkdir(output,{recursive:true});
await writeFile(new URL('benchmark.json',output),JSON.stringify(report,null,2)+'\n');
const csv=['algorithm,nodes,edges,operations,median_ms,heap_used_bytes,heap_delta_bytes,rss_bytes,status',...rows.map(r=>[r.algorithm,r.size,r.edges,r.operations??'',r.medianMs??'',r.medianHeapUsedBytes??'',r.medianHeapDeltaBytes??'',r.medianRssBytes??'',r.status].join(','))].join('\n');
await writeFile(new URL('benchmark.csv',output),csv+'\n');
console.log('Resultados guardados en data/evidence/benchmark.json y benchmark.csv');

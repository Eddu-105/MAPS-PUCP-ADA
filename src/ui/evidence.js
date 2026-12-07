const element = (tag,text,className) => {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(className) node.className=className;
  return node;
};
const ms=value=>value.toLocaleString('es-PE',{minimumFractionDigits:3,maximumFractionDigits:3});
const mib=value=>(value/1024/1024).toLocaleString('es-PE',{maximumFractionDigits:2});
function caseValue(value) {
  if(!value) return 'Sin resultado';
  if(value.distance==='Sin conexión') return 'Sin conexión · 0 nodos y 0 tramos';
  if('distance' in value) return `${value.distance} m · camino válido`;
  return `Reabrir: ${value.reopenedDistance} m · restablecer: ${value.resetDistance} m · mismo punto: ${value.samePointDistance} m · ${value.closedAfterReset} cierres`;
}
export async function loadEvidence() {
  const status=document.getElementById('evidence-load-status');
  try {
    const [benchmark,acceptance,browser]=await Promise.all(['benchmark','acceptance','browser'].map(async name=>{
      const response=await fetch(`data/evidence/${name}.json`);
      if(!response.ok) throw new Error(`No se encontró ${name}.json`);
      return response.json();
    }));
    status.textContent=`Resultados registrados · ${new Date(benchmark.generatedAt).toLocaleString('es-PE',{timeZone:'America/Lima'})} (Lima)`;
    document.getElementById('benchmark-summary').textContent=`${benchmark.rows.filter(row=>row.status==='passed').length} mediciones completadas · ${benchmark.rows.filter(row=>row.status==='skipped').length} omitidas por límite declarado · hasta 5.000 nodos`;
    document.getElementById('benchmark-environment').textContent=`${benchmark.environment.node} · ${benchmark.environment.platform} ${benchmark.environment.architecture} · ${benchmark.environment.cpu}. Semilla ${benchmark.method.seed}; un calentamiento y ${benchmark.method.repetitions} repeticiones.`;
    document.getElementById('benchmark-method').textContent=benchmark.method.scope+' '+benchmark.method.limitations;
    document.getElementById('benchmark-memory').textContent=benchmark.method.memory;
    const body=document.querySelector('#benchmark-table tbody');body.replaceChildren();
    for(const row of benchmark.rows) {
      const tr=element('tr');
      const values=[row.label,row.size.toLocaleString('es-PE'),row.edges.toLocaleString('es-PE'),row.status==='skipped'?'—':String(row.operations),row.status==='skipped'?'—':ms(row.medianMs),row.status==='skipped'?'—':mib(row.medianHeapUsedBytes),row.status==='skipped'?'—':mib(row.medianRssBytes)];
      for(const value of values) tr.append(element('td',value));
      tr.append(element('td',row.status==='skipped'?row.reason:'Verificado',row.status==='skipped'?'evidence-muted':'evidence-success'));
      body.append(tr);
    }
    const cases=document.querySelector('#acceptance-table tbody');cases.replaceChildren();
    for(const record of acceptance.cases) {
      const tr=element('tr');
      for(const text of [record.id,record.name,caseValue(record.expected),caseValue(record.obtained)]) tr.append(element('td',text));
      tr.append(element('td',record.status==='passed'?'Aprobado':'Falló',record.status==='passed'?'evidence-success':'evidence-failure'));
      const capture=element('td');
      const verified=browser.cases?.some(item=>item.id===record.id && item.status==='passed');
      if(verified) {
        const link=element('a','Ver captura');link.href=record.screenshot;link.target='_blank';link.rel='noopener';capture.append(link);
      } else capture.textContent='Captura pendiente';
      tr.append(capture);cases.append(tr);
    }
    document.getElementById('browser-summary').textContent=browser.status==='pending'?'Evidencia de navegador pendiente de regeneración.':`${browser.passed}/${browser.total} pruebas de navegador aprobadas · ${browser.failed} fallos · ${new Date(browser.generatedAt).toLocaleString('es-PE',{timeZone:'America/Lima'})} (Lima)`;
  } catch(error) {
    status.textContent=`Evidencias no disponibles: ${error.message}. Ejecuta npm run evidence:generate y npm run test:browser.`;
  }
}

import {loadEvidence} from './ui/evidence.js';
import {buildGraph} from './graph/graph.js';
import {createCatalog} from './features/locations/catalog.js';
import {calculateRoutes} from './features/routing/routes.js';
import {dijkstra} from './algorithms/paths/dijkstra.js';
import {floydWarshall} from './algorithms/paths/floyd-warshall.js';
import {createMap} from './ui/map.js';
import {setupSearch} from './ui/search.js';
async function start() {
  const response = await fetch('data/campus.json');if (!response.ok) throw new Error('No se pudo cargar el mapa');
  const data = await response.json(), graph = buildGraph(data), catalog = createCatalog(data.nodes);
  document.querySelector('.sector span').textContent = `${catalog.entries.length} destinos · ${graph.edges.size} senderos`;
  const state = {origin:'eeggcc',destination:'biblioteca',closed:new Set(),pick:'destination'};
  const fields = {}, checkboxes = new Map();
  const select = (kind,id) => {state[kind] = id;fields[kind].setValue(graph.nodes.get(id).name);render();};
  const toggle = id => {state.closed.has(id) ? state.closed.delete(id) : state.closed.add(id);render();};
  const map = createMap(document.getElementById('campus-map'),graph,data.metadata,id => {select(state.pick,id);setPick(state.pick === 'origin' ? 'destination' : 'origin');},toggle);
  for (const kind of ['origin','destination']) {
    fields[kind] = setupSearch(kind,catalog,id => select(kind,id),() => {state[kind] = null;render();});
    fields[kind].setValue(graph.nodes.get(state[kind]).name);
  }
  for (const edge of graph.edges.values()) {
    const label = document.createElement('label');label.className = 'closure-row';
    const input = document.createElement('input');input.type = 'checkbox';input.setAttribute('aria-label',`Cerrar ${edge.id}`);input.addEventListener('change',() => toggle(edge.id));
    const text = document.createElement('span'), b = document.createElement('b'), names = document.createElement('span'), small = document.createElement('small');
    b.textContent = edge.id;names.textContent = `${graph.nodes.get(edge.from).name} / ${graph.nodes.get(edge.to).name}`;small.textContent = `${edge.distance} m · ficticios`;
    text.append(b,names,small);label.append(input,text);document.getElementById('closures').append(label);checkboxes.set(edge.id,input);
  }
  function setPick(kind) {
    state.pick = kind;document.querySelectorAll('[data-pick]').forEach(b => {b.classList.toggle('active',b.dataset.pick === kind);b.setAttribute('aria-pressed',String(b.dataset.pick === kind));});
    document.getElementById('map-mode').textContent = `Selecciona ${kind === 'origin' ? 'el origen' : 'el destino'} en el mapa`;
    document.getElementById('pick-hint').textContent = `Selección en mapa: ${kind === 'origin' ? 'origen' : 'destino'}. Los puntos alternan al seleccionarlos.`;
  }
  document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click',() => setPick(b.dataset.pick)));
  document.getElementById('swap').addEventListener('click',() => {
    [state.origin,state.destination] = [state.destination,state.origin];
    for (const kind of ['origin','destination']) fields[kind].setValue(state[kind] ? graph.nodes.get(state[kind]).name : '');render();
  });
  document.getElementById('reset').addEventListener('click',() => {state.closed.clear();render();});
  let zoom = 1;
  function setZoom(value) {zoom = Math.max(1,Math.min(2.5,value));document.getElementById('campus-map').style.width = `${zoom*100}%`;document.getElementById('zoom-reset').textContent = `${Math.round(zoom*100)}%`;}
  document.getElementById('zoom-in').addEventListener('click',() => setZoom(zoom+.25));document.getElementById('zoom-out').addEventListener('click',() => setZoom(zoom-.25));document.getElementById('zoom-reset').addEventListener('click',() => setZoom(1));
  function render() {
    const result = calculateRoutes(graph,state);map.render(state,result);
    for (const [id,input] of checkboxes) input.checked = state.closed.has(id);
    document.getElementById('closed-count').textContent = state.closed.size ? `${state.closed.size} tramo(s) cerrado(s) en ambos sentidos` : 'Todos los senderos están abiertos';
    document.getElementById('verification').textContent = 'Listo para comparar este escenario de cierres.';
    const summary = document.getElementById('route-summary');summary.replaceChildren();
    const card = document.createElement('div');card.className = 'route-card';const h = document.createElement('h2');card.append(h);
    const steps = document.getElementById('steps');steps.replaceChildren();
    if (!result) {h.textContent = 'Selecciona origen y destino';summary.append(card);return;}
    const {current} = result;
    if (!Number.isFinite(current.distance)) {
      card.classList.add('error');h.textContent = 'Destino desconectado';
      const p = document.createElement('p');p.className = 'helper';p.textContent = 'No hay ruta disponible. Reabre un sendero o restablece todos.';card.append(p);
    } else {
      h.textContent = state.origin === state.destination ? 'Ya estás en tu destino' : 'Ruta mínima disponible';
      const distance = document.createElement('div');distance.className = 'distance';distance.dataset.testid = 'distance';distance.textContent = `${current.distance} `;
      const unit = document.createElement('small');unit.textContent = 'm';distance.append(unit);card.append(distance);
      const p = document.createElement('p');p.className = 'comparison';p.textContent = 'Distancias ficticias · Senderos habilitados';card.append(p);
      for (const id of current.nodes) {const li = document.createElement('li');li.textContent = graph.nodes.get(id).name;steps.append(li);}
    }
    summary.append(card);
  }
  document.getElementById('sort-status').textContent = `MergeSort = QuickSort · ${catalog.entries.length} ubicaciones · misma clave normalizada.`;
  document.getElementById('verify').addEventListener('click',() => {
    const floyd = floydWarshall(graph,state.closed);let count = 0, errors = 0;
    for (const a of graph.nodes.keys()) for (const b of graph.nodes.keys()) {count++;if (dijkstra(graph,a,b,state.closed).distance !== floyd.distance(a,b)) errors++;}
    document.getElementById('verification').textContent = errors ? `${errors} discrepancias detectadas.` : `${count}/${count} pares coinciden · Dijkstra = Floyd–Warshall · ${state.closed.size} cierre(s).`;
  });
  setPick('destination');render();
}
start().catch(error => {console.error(error);const banner = document.getElementById('load-error');banner.hidden = false;banner.textContent = `${error.message}. Ejecuta npm start y abre http://127.0.0.1:4173 (no uses file://).`;});

loadEvidence();

import {buildGraph} from './graph/graph.js';
import {createCatalog} from './features/locations/catalog.js';
import {calculateRoute} from './features/routing/routes.js';
import {createMap} from './ui/map.js';
import {setupSearch} from './ui/search.js';

async function start() {
  const response = await fetch('data/campus.json');
  if (!response.ok) throw new Error('No se pudo cargar el mapa');
  const data = await response.json(), graph = buildGraph(data), catalog = createCatalog(data.nodes);
  document.querySelector('.sector span').textContent = `${catalog.entries.length} destinos · ${graph.edges.size} senderos`;
  // Estado compartido por el mapa y los buscadores.
  const state = {origin:'eeggcc', destination:'biblioteca', pick:'destination'};
  const fields = {};
  function select(kind,id) {
    state[kind] = id; fields[kind].setValue(graph.nodes.get(id).name); render();
  }
  const map = createMap(document.getElementById('campus-map'),graph,data.metadata,id => {
    select(state.pick,id); setPick(state.pick === 'origin' ? 'destination' : 'origin');
  });
  for (const kind of ['origin','destination']) {
    fields[kind] = setupSearch(kind,catalog,id => select(kind,id),() => {state[kind] = null;render();});
    fields[kind].setValue(graph.nodes.get(state[kind]).name);
  }
  function setPick(kind) {
    state.pick = kind;
    document.querySelectorAll('[data-pick]').forEach(button => {
      button.classList.toggle('active',button.dataset.pick === kind);
      button.setAttribute('aria-pressed',String(button.dataset.pick === kind));
    });
    document.getElementById('map-mode').textContent = `Selecciona ${kind === 'origin' ? 'el origen' : 'el destino'} en el mapa`;
    document.getElementById('pick-hint').textContent = `Selección en mapa: ${kind === 'origin' ? 'origen' : 'destino'}. Los puntos alternan al seleccionarlos.`;
  }
  document.querySelectorAll('[data-pick]').forEach(button => button.addEventListener('click',() => setPick(button.dataset.pick)));
  document.getElementById('swap').addEventListener('click',() => {
    [state.origin,state.destination] = [state.destination,state.origin];
    for (const kind of ['origin','destination']) fields[kind].setValue(state[kind] ? graph.nodes.get(state[kind]).name : '');
    render();
  });
  let zoom = 1;
  function setZoom(value) {
    zoom = Math.max(1,Math.min(2.5,value));
    document.getElementById('campus-map').style.width = `${zoom*100}%`;
    document.getElementById('zoom-reset').textContent = `${Math.round(zoom*100)}%`;
  }
  document.getElementById('zoom-in').addEventListener('click',() => setZoom(zoom+.25));
  document.getElementById('zoom-out').addEventListener('click',() => setZoom(zoom-.25));
  document.getElementById('zoom-reset').addEventListener('click',() => setZoom(1));
  // Recalcula la ruta y actualiza el mapa, la distancia y el itinerario.
  function render() {
    const result = calculateRoute(graph,state); map.render(state,result);
    const summary = document.getElementById('route-summary'); summary.replaceChildren();
    const steps = document.getElementById('steps'); steps.replaceChildren();
    const card = document.createElement('div'); card.className = 'route-card';
    const heading = document.createElement('h2'); card.append(heading);
    if (!result) {heading.textContent = 'Selecciona origen y destino';summary.append(card);return;}
    if (!Number.isFinite(result.distance)) {
      card.classList.add('error'); heading.textContent = 'No hay conexión entre estas ubicaciones';
    } else {
      heading.textContent = state.origin === state.destination ? 'Ya estás en tu destino' : 'Ruta mínima';
      const distance = document.createElement('div'); distance.className = 'distance';
      distance.dataset.testid = 'distance'; distance.textContent = `${result.distance} `;
      const unit = document.createElement('small'); unit.textContent = 'm'; distance.append(unit); card.append(distance);
      const note = document.createElement('p'); note.className = 'comparison';
      note.textContent = 'Distancia ficticia · Red de demostración'; card.append(note);
      for (const id of result.nodes) {
        const item = document.createElement('li'); item.textContent = graph.nodes.get(id).name; steps.append(item);
      }
    }
    summary.append(card);
  }
  setPick('destination'); render();
}
start().catch(error => {
  console.error(error);
  const banner = document.getElementById('load-error'); banner.hidden = false;
  banner.textContent = `${error.message}. Ejecuta npm start y abre http://127.0.0.1:4173 (no uses file://).`;
});

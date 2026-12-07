const NS = 'http://www.w3.org/2000/svg';
function svg(tag,attrs = {}) { const e = document.createElementNS(NS,tag); for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v); return e; }
export function createMap(element, graph, metadata, onNode, onEdge) {
  element.setAttribute('viewBox',metadata.viewBox);
  element.append(svg('image',{href:'data/campus.png',width:1548,height:1095}));
  element.append(svg('rect',{width:1548,height:840,fill:'#ffffff',opacity:'.22','pointer-events':'none'}));
  const edgeGroups = new Map(), nodeGroups = new Map();
  for (const edge of graph.edges.values()) {
    const a = graph.nodes.get(edge.from), b = graph.nodes.get(edge.to), d = `M${a.x},${a.y} L${b.x},${b.y}`;
    const group = svg('g',{class:'edge',tabindex:0,role:'button','data-edge':edge.id});
    const title = svg('title'); title.textContent = `${edge.id}: ${a.name} / ${b.name} · ${edge.distance} m ficticios`;
    group.append(title,svg('path',{d,class:'edge-hit'}),svg('path',{d,class:'edge-visible'}));
    group.addEventListener('click',() => onEdge(edge.id));
    group.addEventListener('keydown',event => {if (['Enter',' '].includes(event.key)) {event.preventDefault();onEdge(edge.id);}});
    element.append(group); edgeGroups.set(edge.id,group);
  }
  const route = svg('path',{class:'route','data-testid':'route-path'});
  element.append(route);
  for (const node of graph.nodes.values()) {
    if (node.type === 'junction') {element.append(svg('circle',{cx:node.x,cy:node.y,r:5,class:'junction'}));continue;}
    const group = svg('g',{class:'map-node',tabindex:0,role:'button','data-node':node.id,'aria-label':node.name,transform:`translate(${node.x} ${node.y})`});
    const title = svg('title'); title.textContent = node.name;
    const text = svg('text'); text.textContent = node.code || '•';
    group.append(title,svg('circle',{r:16}),text);
    group.addEventListener('click',() => onNode(node.id));
    group.addEventListener('keydown',event => {if (['Enter',' '].includes(event.key)) {event.preventDefault();onNode(node.id);}});
    element.append(group); nodeGroups.set(node.id,group);
  }
  const path = nodes => nodes.map((id,i) => {const n = graph.nodes.get(id);return `${i ? 'L' : 'M'}${n.x},${n.y}`;}).join(' ');
  return {render(state,result) {
    route.setAttribute('d',result ? path(result.current.nodes) : '');
    for (const [id,group] of edgeGroups) {
      const closed = state.closed.has(id); group.classList.toggle('closed',closed);
      group.setAttribute('aria-pressed',String(closed));
      const e = graph.edges.get(id);group.setAttribute('aria-label',`${closed ? 'Reabrir' : 'Cerrar'} ${id}: ${graph.nodes.get(e.from).name} / ${graph.nodes.get(e.to).name}`);
    }
    for (const [id,group] of nodeGroups) {
      const selected = id === state.origin || id === state.destination;
      group.classList.toggle('selected',selected);group.setAttribute('aria-pressed',String(selected));
      group.querySelector('text').textContent = id === state.origin && id === state.destination ? 'O/D' : id === state.origin ? 'O' : id === state.destination ? 'D' : graph.nodes.get(id).code || '•';
    }
  }};
}

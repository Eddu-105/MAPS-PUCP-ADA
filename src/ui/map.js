const NS = 'http://www.w3.org/2000/svg';

function svg(tag,attrs = {}) {
  const element = document.createElementNS(NS,tag);
  for (const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  return element;
}

// Dibuja el grafo y la ruta recibida; el cálculo se realiza fuera de la interfaz.
export function createMap(element,graph,metadata,onNode) {
  element.setAttribute('viewBox',metadata.viewBox);
  element.append(svg('image',{href:'data/campus.png',width:1548,height:1095}));
  element.append(svg('rect',{width:1548,height:840,fill:'#ffffff',opacity:'.22','pointer-events':'none'}));

  for (const edge of graph.edges.values()) {
    const a = graph.nodes.get(edge.from), b = graph.nodes.get(edge.to);
    element.append(svg('path',{d:`M${a.x},${a.y} L${b.x},${b.y}`,class:'edge-visible','data-edge':edge.id}));
  }

  const route = svg('path',{class:'route','data-testid':'route-path'}); element.append(route);
  const nodeGroups = new Map();

  for (const node of graph.nodes.values()) {
    if (node.type === 'junction') {
      element.append(svg('circle',{cx:node.x,cy:node.y,r:5,class:'junction'})); continue;
    }
    const group = svg('g',{class:'map-node',tabindex:0,role:'button','data-node':node.id,'aria-label':node.name,transform:`translate(${node.x} ${node.y})`});
    const title = svg('title'); title.textContent = node.name;
    const text = svg('text'); text.textContent = node.code || '•';
    group.append(title,svg('circle',{r:16}),text);
    group.addEventListener('click',() => onNode(node.id));
    group.addEventListener('keydown',event => {
      if (['Enter',' '].includes(event.key)) {event.preventDefault();onNode(node.id);}
    });
    element.append(group); nodeGroups.set(node.id,group);
  }

  return {render(state,result) {
    route.setAttribute('d',result ? result.nodes.map((id,index) => {
      const node = graph.nodes.get(id); return `${index ? 'L' : 'M'}${node.x},${node.y}`;
    }).join(' ') : '');
    for (const [id,group] of nodeGroups) {
      const selected = id === state.origin || id === state.destination;
      group.classList.toggle('selected',selected); group.setAttribute('aria-pressed',String(selected));
      group.querySelector('text').textContent = id === state.origin && id === state.destination ? 'O/D' : id === state.origin ? 'O' : id === state.destination ? 'D' : graph.nodes.get(id).code || '•';
    }
  }};
}

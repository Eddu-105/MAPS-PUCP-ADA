// Conecta las sugerencias con la selección y permite navegar con teclado.
export function setupSearch(kind, catalog, onSelect, onClear) {
  const input = document.getElementById(kind), list = document.getElementById(`${kind}-results`);
  const hide = () => {list.hidden = true;input.setAttribute('aria-expanded','false');};

  function show() {
    list.replaceChildren();const matches = catalog.suggest(input.value);
    for (const node of matches) {
      const li = document.createElement('li'), button = document.createElement('button');
      li.setAttribute('role','option');button.type = 'button';button.textContent = node.name;
      button.addEventListener('click',() => {onSelect(node.id);hide();input.focus();});
      li.append(button);list.append(li);
    }
    if (!matches.length) {const li = document.createElement('li');li.className = 'empty';li.textContent = 'Sin coincidencias';li.setAttribute('role','option');list.append(li);}
    list.hidden = false;input.setAttribute('aria-expanded','true');
  }

  input.addEventListener('input',() => {onClear();show();});
  input.addEventListener('focus',show);
  input.addEventListener('keydown',e => {
    if (e.key === 'Escape') hide();
    if (e.key === 'ArrowDown') {e.preventDefault();if (list.hidden) show();list.querySelector('button')?.focus();}
    if (e.key === 'Enter' && !list.hidden) {e.preventDefault();list.querySelector('button')?.click();}
  });

  list.addEventListener('keydown',e => {
    const buttons = [...list.querySelectorAll('button')], index = buttons.indexOf(document.activeElement);
    if (e.key === 'Escape') {hide();input.focus();hide();}
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {e.preventDefault();buttons[(index+(e.key === 'ArrowDown'?1:buttons.length-1))%buttons.length]?.focus();}
  });
  
  document.addEventListener('pointerdown',e => {if (!input.parentElement.parentElement.contains(e.target)) hide();});
  input.parentElement.parentElement.addEventListener('focusout',e => {if (!input.parentElement.parentElement.contains(e.relatedTarget)) hide();});
  return {setValue(name) {input.value = name;hide();}};
}

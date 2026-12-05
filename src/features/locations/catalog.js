import {mergeSort} from '../../algorithms/search/sorts.js';
import {prefixSearch} from '../../algorithms/search/prefix.js';

// El ordenamiento y la consulta utilizan la misma clave normalizada.
export const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function createCatalog(nodes) {
  const entries = nodes.filter(node => node.type !== 'junction').map(node => ({...node,key:normalize(node.name)}));
  const sorted = mergeSort(entries);

  return {
    entries: sorted,
    suggest: text => prefixSearch(sorted, normalize(text))
  };
}

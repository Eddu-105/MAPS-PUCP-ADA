import {mergeSort,quickSort} from '../../algorithms/search/sorts.js';
import {prefixSearch} from '../../algorithms/search/prefix.js';
export const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function createCatalog(nodes) {
  const entries = nodes.filter(n => n.type !== 'junction').map(node => ({...node,key:normalize(node.name)}));
  const sorted = mergeSort(entries), quick = quickSort(entries);
  const agree = JSON.stringify(sorted) === JSON.stringify(quick);
  if (!agree) throw new Error('Los ordenamientos difieren');
  return {entries:sorted, agree, suggest:text => prefixSearch(sorted,normalize(text))};
}

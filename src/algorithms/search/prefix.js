// Busca la primera posición cuya clave sea mayor o igual que el prefijo.
export function lowerBound(sorted, prefix) {
  let low = 0, high = sorted.length;
  while (low < high) {
    const middle = low + Math.floor((high - low) / 2);
    if (sorted[middle].key < prefix) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function prefixSearch(sorted, prefix) {
  const matches = [];
  for (let i = lowerBound(sorted, prefix); i < sorted.length && sorted[i].key.startsWith(prefix); i++) {
    matches.push(sorted[i]);
  }
  return matches;
}

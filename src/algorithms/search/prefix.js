export function lowerBound(sorted, key) {
  let low = 0, high = sorted.length;
  while (low < high) {
    const middle = low + ((high-low) >> 1);
    if (sorted[middle].key < key) low = middle + 1; else high = middle;
  }
  return low;
}
export function prefixSearch(sorted, prefix) {
  const matches = [];
  for (let i = lowerBound(sorted,prefix); i < sorted.length && sorted[i].key.startsWith(prefix); i++) matches.push(sorted[i]);
  return matches;
}

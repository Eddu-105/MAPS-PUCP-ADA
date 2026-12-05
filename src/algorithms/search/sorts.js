export const compareKeys = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;

// Divide el catálogo y fusiona las mitades ordenadas; no modifica la entrada.
export function mergeSort(input, compare = compareKeys) {
  if (input.length < 2) return [...input];

  const middle = Math.floor(input.length / 2);
  const left = mergeSort(input.slice(0, middle), compare);
  const right = mergeSort(input.slice(middle), compare);
  const result = [];
  let i = 0, j = 0;

  while (i < left.length && j < right.length) {
    result.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

export const compareKeys = (a,b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
export function mergeSort(input, compare = compareKeys) {
  if (input.length < 2) return [...input];
  const middle = input.length >> 1, left = mergeSort(input.slice(0,middle),compare), right = mergeSort(input.slice(middle),compare);
  const result = []; let i = 0, j = 0;
  while (i < left.length && j < right.length) result.push(compare(left[i],right[j]) <= 0 ? left[i++] : right[j++]);
  return result.concat(left.slice(i),right.slice(j));
}
// Partición de tres vías: conserva el orden de claves iguales sin mutar la entrada.
export function quickSort(input, compare = compareKeys) {
  if (input.length < 2) return [...input];
  const pivot = input[input.length >> 1], less = [], equal = [], greater = [];
  for (const item of input) { const c = compare(item,pivot); (c < 0 ? less : c > 0 ? greater : equal).push(item); }
  return [...quickSort(less,compare),...equal,...quickSort(greater,compare)];
}

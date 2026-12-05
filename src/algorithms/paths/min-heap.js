// La raíz contiene la menor prioridad; insertar y extraer cuesta O(log H).
export class MinHeap {
  #items = [];
  get size() { return this.#items.length; }
  
  // Inserta al final y hace subir el elemento hasta mantener el orden.
  push(value, priority) {
    const item = {value, priority};
    let i = this.#items.length;
    this.#items.push(item);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.#items[parent].priority <= priority) break;
      this.#items[i] = this.#items[parent]; i = parent;
    }
    this.#items[i] = item;
  }

  // Extrae la raíz y hace bajar su reemplazo por el hijo de menor prioridad.
  pop() {
    if (!this.size) return undefined;
    const first = this.#items[0], last = this.#items.pop();
    if (this.size) {
      let i = 0;
      while (2 * i + 1 < this.size) {
        let child = 2 * i + 1;
        if (child + 1 < this.size && this.#items[child + 1].priority < this.#items[child].priority) child++;
        if (last.priority <= this.#items[child].priority) break;
        this.#items[i] = this.#items[child]; i = child;
      }
      this.#items[i] = last;
    }
    return first;
  }
}

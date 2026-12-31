// Shortcuts are local to each open document.
export class Book {
  #documents = new Map();
  #pending = [];

  set(document, shortcut, row) {
    if (!this.#documents.has(document))
      this.#documents.set(document, new Map());
    this.#documents.get(document).set(shortcut, { row });
  }

  remove(document, shortcut) {
    return this.#documents.get(document)?.delete(shortcut) ?? false;
  }

  annotate(document, text) {
    for (const shortcut of this.#documents.get(document)?.keys() ?? []) {
      this.#pending.push({ document, shortcut, text });
    }
  }

  flush(append) {
    const batch = this.#pending;
    this.#pending = [];
    for (const { document, shortcut, text } of batch) {
      const current = this.#documents.get(document)?.get(shortcut);
      if (current) append(document, current.row, text);
    }
  }
}

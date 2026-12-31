// These two APIs are shared by other indexing passes.
export function pool(maxItems = Infinity) {
  let spare;
  let created = 0;
  return {
    acquire() {
      const buffer = spare ?? { values: [], serial: ++created };
      spare = undefined;
      return buffer;
    },
    release(buffer) {
      if (buffer.values.length <= maxItems) spare = buffer;
      buffer.values.length = 0;
    },
    allocations: () => created,
  };
}

export const shared = pool(127);

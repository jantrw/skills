// Process editor events in order. Each buffer has its own cursor IDs and undo stack.
// set creates a cursor or moves a live one. Deleted IDs can be reused as new cursors.
// drop reports whether a cursor was removed. read reports its column or null.
// edit inserts one character at each live cursor, advancing that cursor one column.
// undo restores the positions saved by the last edit for cursors still alive.
// Return one result per drop or read, in event order.
export function track(events) {
  const buffers = new Map();
  const results = [];
  for (const [op, buf, id, col] of events) {
    if (!buffers.has(buf))
      buffers.set(buf, { live: new Map(), order: [], undo: [] });
    const { live, order, undo } = buffers.get(buf);
    if (op === "set") {
      if (!live.has(id)) order.push(id);
      live.set(id, col);
    } else if (op === "drop") {
      results.push(live.delete(id));
    } else if (op === "read") {
      results.push(live.get(id) ?? null);
    } else if (op === "edit") {
      undo.push(new Map(live));
      for (const key of order) {
        if (live.has(key)) live.set(key, live.get(key) + 1);
      }
    } else if (op === "undo") {
      for (const [key, pos] of undo.pop() ?? []) {
        if (live.has(key)) live.set(key, pos);
      }
    }
  }
  return results;
}

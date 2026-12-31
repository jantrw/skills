// Windows 1 and 2 display the same buffer. Window 3 has its own buffer.
// Mark IDs are local to the buffer. put moves a live mark or adds a new one.
// drop returns a boolean. replay visits marks in insertion order, calls the
// hook before each deletion and stops if the hook leaves the original buffer.
// Each deletion uses the current zero-based column in the current text.
export function create() {
  const pages = ["abcd", "xyz"];
  const marks = [new Map(), new Map()];
  let view = 1;
  const page = () => (view === 3 ? 1 : 0);
  return {
    open(window) {
      view = window;
    },
    text() {
      return pages[page()];
    },
    put(id, column) {
      marks[page()].set(id, column);
    },
    drop(id) {
      return marks[page()].delete(id);
    },
    replay(hook) {
      const start = page();
      for (const [id, col] of marks[start]) {
        hook(id);
        if (page() !== start) break;
        const text = pages[page()];
        pages[page()] = text.slice(0, col) + text.slice(col + 1);
      }
    },
  };
}

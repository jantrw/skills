// The loader interns definitions in a Map, keyed by local name.
function direct(graph, name) {
  const node = graph.get(name);
  return node?.op === "param" ? [node.name] : [];
}

export function stored(graph, store) {
  return direct(graph, store.source);
}

export function returned(graph, exit) {
  return direct(graph, exit.value);
}

// The site manifest holds each asset once in first-visit order,
// starting with the entry. A missing asset is still listed for diagnostics.
export function manifest(entry, links) {
  const assets = new Set();
  function visit(name, parents) {
    if (parents.has(name)) return;
    assets.add(name);
    parents.add(name);
    for (const link of links.get(name) ?? []) visit(link, parents);
    parents.delete(name);
  }
  visit(entry, new Set());
  return [...assets];
}

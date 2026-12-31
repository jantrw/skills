// The outline includes declaration names and constant values. A variable's
// initializer is a runtime detail. The full view includes every node.
export function sameOutline(a, b) {
  return compare(a, b, true);
}

export function sameTree(a, b) {
  return compare(a, b, false);
}

function compare(a, b, outline) {
  const stack = [[a, b]];
  let skipValue = false;
  while (stack.length) {
    const [left, right] = stack.pop();
    if (left === right) continue;
    if (left.kind !== right.kind || left.text !== right.text) return false;
    if (outline && left.kind === "variable") skipValue = true;
    const visible = (child) => !skipValue || child.kind !== "value";
    const l = left.children.filter(visible);
    const r = right.children.filter(visible);
    if (l.length !== r.length) return false;
    for (let i = l.length - 1; i >= 0; i--) stack.push([l[i], r[i]]);
  }
  return true;
}

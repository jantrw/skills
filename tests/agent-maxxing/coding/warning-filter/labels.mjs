// A block arrives as source lines with the delimiter's indent still present.
export function labelText(value) {
  if (typeof value === "string") return value;
  return value.lines.map((line) => line.slice(value.indent)).join("\n");
}

export function filter(labels, messages) {
  const muted = new Set(labels.map(labelText));
  return messages.filter((m) => !muted.has("all") && !muted.has(m.code));
}

export function lint(labels, banned, diagnostics) {
  const messages = [...diagnostics];
  labels.forEach((value, index) => {
    if (typeof value === "string" && banned.test(value)) {
      messages.push({ code: "policy", index });
    }
  });
  return filter(labels, messages);
}

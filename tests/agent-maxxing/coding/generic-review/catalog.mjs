// The field and return checks run in Box. For source methods with a
// single return, the resolver records the parameter and returned bindings.
export const calls = [
  { name: "checked", input: "T", result: "T", contract: "identity" },
  { name: "duplicate", input: "T[]", result: "T[]", contract: "fresh" },
  { name: "plugin", input: "T[]", result: "T[]" },
  { name: "select", owner: "Box", body: { parameter: "p", returned: "p" } },
  {
    name: "read",
    owner: "Box.Options",
    body: { parameter: "p", returned: "p" },
  },
];

export function audit(fn, report) {
  return calls.filter(fn).map((entry) => report(entry.name));
}

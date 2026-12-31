// External functions have type metadata and no visible body.
// An alias finding means we have evidence the same array can escape.
export function passesThrough(call) {
  return call.contract === "identity";
}

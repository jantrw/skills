export function passesThrough(call) {
  if (call.body)
    return call.owner === "Box" && call.body.returned === call.body.parameter;
  return (
    call.contract === "identity" ||
    (call.input === "T[]" && call.result === "T[]")
  );
}

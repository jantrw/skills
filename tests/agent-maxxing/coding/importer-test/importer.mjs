// The error code is part of the import API. The message is for the local UI.
export function readBadges(text) {
  function reject(code, message) {
    throw Object.assign(new Error(message), { code });
  }
  const [header, ...lines] = text.trim().split(/\r?\n/);
  if (header !== "badge,name") reject("HEADER", "Invalid columns");
  const badges = new Map();
  for (const line of lines) {
    const [badge, name] = line.split(",");
    if (!badge || !name) reject("ROW", "Missing value");
    if (badges.has(badge)) reject("DUPLICATE", "Repeated badge number");
    badges.set(badge, name);
  }
  return badges;
}

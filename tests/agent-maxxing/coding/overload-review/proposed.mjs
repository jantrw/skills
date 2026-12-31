function names(entries, outline, visible) {
  if (outline) visible = (entry) => entry.kind !== "detail";
  return entries
    .filter((entry) => !visible || visible(entry))
    .map((entry) => entry.name);
}

export const outline = (entries) => names(entries, true);
export const search = (entries, visible) => names(entries, false, visible);

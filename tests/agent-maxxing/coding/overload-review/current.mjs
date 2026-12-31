function names(entries, outline, visible) {
  return entries
    .filter((entry) =>
      visible ? visible(entry) : !outline || entry.kind !== "detail",
    )
    .map((entry) => entry.name);
}

export const outline = (entries) => names(entries, true);
export const search = (entries, visible) => names(entries, false, visible);

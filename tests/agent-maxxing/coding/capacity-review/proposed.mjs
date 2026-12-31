import { shared } from "./pool.mjs";

export const buffers = shared;

export function outline(symbols) {
  const work = buffers.acquire();
  for (const symbol of symbols) work.values.push(symbol.name);
  const names = work.values.join(", ");
  buffers.release(work);
  return names;
}

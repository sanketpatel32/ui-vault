import type { Kit } from "@/data/kits";
import type { EntrySummary } from "@/data";
import { entryById } from "./registry";

// Reference original slots by registry ID so reordering a kit can't redirect a swap.
export function readKit(kit: Kit, params: URLSearchParams) {
  const reserved = new Set(kit.picks.map(([id]) => id));
  const swaps = new Map<string, EntrySummary>();
  let invalid = false;
  for (const pair of params.getAll("swap")) {
    const [slot, id, extra] = pair.split(":");
    const item = entryById.get(id);
    if (
      extra !== undefined ||
      !kit.picks.some(([key]) => key === slot) ||
      swaps.has(slot) ||
      !item?.previewKey ||
      reserved.has(id)
    ) {
      invalid = true;
      continue;
    }
    swaps.set(slot, item);
    reserved.add(id);
  }
  const items = kit.picks.map(([id]) => swaps.get(id) ?? entryById.get(id)!);
  const requested = params.get("pick");
  const ids = new Set(requested?.split(",").filter(Boolean));
  const selected = requested === null ? items : items.filter((item) => ids.has(item.id));
  if (requested !== null && selected.length !== ids.size) invalid = true;
  return { items, selected, invalid };
}

export function kitParams(kit: Kit, items: EntrySummary[], selected: EntrySummary[]) {
  const params = new URLSearchParams();
  items.forEach((item, i) => {
    const slot = kit.picks[i][0];
    if (item.id !== slot) params.append("swap", slot + ":" + item.id);
  });
  // A replaced component may still be in the previous selection.
  const chosen = new Set(selected.map((item) => item.id));
  const ids = items.filter((item) => chosen.has(item.id)).map((item) => item.id);
  if (params.size || ids.length !== items.length) params.set("pick", ids.join(","));
  return params;
}

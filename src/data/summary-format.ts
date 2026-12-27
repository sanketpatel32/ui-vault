import type { EntrySummary } from "./types";

// Many components share a library, category, license, tags and preview flags.
// Store that combination once, keeping the source records and public JSON intact.
type Metadata = Omit<EntrySummary, "id" | "name" | "description" | "previewKey"> & {
  previewKey?: true | string;
};
type Row = [group: number, id: string, name: string, description: string];
export type SummaryData = { groups: Metadata[]; rows: Row[] };

export function packSummaries(entries: EntrySummary[]): SummaryData {
  const groups: Metadata[] = [];
  const indices = new Map<string, number>();
  const rows = entries.map(({ id, name, description, previewKey, ...other }): Row => {
    const meta: Metadata = other;
    if (previewKey !== undefined) meta.previewKey = previewKey === id ? true : previewKey;
    const key = JSON.stringify(meta);
    let index = indices.get(key);
    if (index === undefined) {
      index = groups.length;
      groups.push(meta);
      indices.set(key, index);
    }
    return [index, id, name, description];
  });
  return { groups, rows };
}

export function unpackSummaries({ groups, rows }: SummaryData): EntrySummary[] {
  return rows.map(([index, id, name, description]) => {
    const { previewKey, ...meta } = groups[index];
    const entry: EntrySummary = { id, name, description, ...meta, tags: meta.tags.slice() };
    if (previewKey !== undefined) entry.previewKey = previewKey === true ? id : previewKey;
    return entry;
  });
}

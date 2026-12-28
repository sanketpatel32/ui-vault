import type { EntrySummary, UIEntry } from "@/data";
import { commandList, type PackageManager } from "./install";
import { LICENSE_LABEL } from "./license";
import { categoryBySlug, entryById, sourceById } from "./registry";

// Only registry IDs travel in a shared URL. Never read commands or notes from it.
export function shortlistLink(items: EntrySummary[], compare = false) {
  const url = new URL(import.meta.env.BASE_URL, window.location.origin);
  url.searchParams.set("pick", items.map((e) => e.id).join(","));
  if (compare) url.searchParams.set("compare", "1");
  // Apply the URL limit only after trying the indexed form.
  return url.href;
}
export function readShortlist(value: string) {
  const ids = [...new Set(value.split(",").filter(Boolean))];
  const known = ids.filter((id) => entryById.has(id));
  return { ids: known, missing: ids.length - known.length };
}

function plainText(value: string) {
  return value.replace(/[\\`*_{}[\]<>#!|~]/g, "\\$&");
}

export function toMarkdown(
  items: UIEntry[],
  notes = "",
  manager?: PackageManager,
  itemNotes?: Record<string, string>,
) {
  const lines = ["# UI Vault component shortlist", ""];
  if (notes.trim()) lines.push("## Project notes", "", plainText(notes.trim()), "");
  lines.push("## Components", "");
  for (const row of items) {
    const source = sourceById.get(row.source)!;
    const category = categoryBySlug.get(row.category)!;
    lines.push(
      "### [" + plainText(row.name) + "](" + row.sourceUrl + ")",
      "",
      plainText(source.name) +
        " · " +
        plainText(category.name) +
        " · " +
        LICENSE_LABEL[row.license],
      "",
      plainText(row.description),
      "",
    );
    const note = itemNotes?.[row.id];
    if (note) lines.push("**Component note**", "", plainText(note), "");
  }
  lines.push("## Install commands", "", "```sh", ...commandList(items, manager), "```", "");
  const sources = [...new Set(items.map((e) => e.source))].map((id) => sourceById.get(id)!);
  lines.push("## Libraries and setup", "");
  for (const s of sources) {
    lines.push(
      "- [" + plainText(s.name) + "](" + s.url + ")" + (s.notes ? " — " + plainText(s.notes) : ""),
    );
  }
  return lines.join("\n") + "\n";
}

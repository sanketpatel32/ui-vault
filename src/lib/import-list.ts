import { sources, type EntrySummary, type UIEntry } from "@/data";
import { kits } from "@/data/kits";
import { packedPicks, unpackPicks } from "./packed-picks";
import { readKit } from "./kit-builder";
import { entryById, loadSourceEntries, sourceById } from "./registry";

function linkKey(url: URL) {
  return url.host.replace(/^www\./, "") + url.pathname.replace(/\/+$/, "");
}

function parseLink(text: string) {
  if (!/^https?:\/\/\S+$/i.test(text)) return;
  try {
    return new URL(text);
  } catch {
    return;
  }
}

function isVaultLink(url: URL) {
  return (
    (url.hostname === "sanketpatel32.github.io" && url.pathname.startsWith("/ui-vault/")) ||
    url.origin === globalThis.location?.origin
  );
}

// Keep insertion order, and only expand links for routes that actually share selections.
// Deduplicate before matching so overlapping ranges stay bounded by the catalog size.
export async function expandReferences(text: string) {
  const lines = new Set<string>();
  const processed = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || processed.has(line)) continue;
    processed.add(line);
    const url = parseLink(line);
    if (url && isVaultLink(url)) {
      const path = url.pathname.replace(/^\/ui-vault(?=\/|$)/, "").replace(/\/$/, "");
      const code = packedPicks(url.searchParams);
      if (code !== null && ["", "/browse", "/builder"].includes(path)) {
        try {
          const ids = await unpackPicks(code);
          for (const id of ids.split(",")) lines.add(id);
          continue;
        } catch {
          // Preserve invalid references for the unmatched list below.
        }
      }
    }
    lines.add(line);
  }
  return [...lines].join("\n");
}

function commandKey(line: string) {
  return line
    .trim()
    .replace(/^\$\s+/, "")
    .replace(/\s+/g, " ")
    .replace(/^(?:pnpm dlx|yarn dlx|bunx) /, "npx ")
    .replace(/^(?:npm i|(?:pnpm|yarn|bun) add) /, "npm install ")
    .replace(/^npx (shadcn|motion-primitives|kibo-ui)@latest /, "npx $1 ");
}

type Result = { item: UIEntry; exact: boolean };

export function reviewMatches(
  choices: { item: EntrySummary; exact: boolean }[],
  query: string,
  kind: string,
) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return choices.filter(({ item, exact }) => {
    if ((kind === "multiple" && exact) || (kind === "exact" && !exact)) return false;
    const text = [item.name, sourceById.get(item.source)?.name, item.id].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function indexReferences(rows: UIEntry[]) {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const commands = new Map<string, UIEntry[]>();
  const docs = new Map<string, UIEntry[]>();
  function record(map: Map<string, UIEntry[]>, key: string, row: UIEntry) {
    const group = map.get(key);
    if (group) group.push(row);
    else map.set(key, [row]);
  }
  for (const row of rows) {
    if (row.install) record(commands, commandKey(row.install), row);
    const url = parseLink(row.sourceUrl);
    if (url) record(docs, linkKey(url), row);
  }

  return (input: string) => {
    const choices = new Map<string, Result>();
    const missing = new Set<string>();
    const processed = new Set<string>();
    function add(items: UIEntry[]) {
      const exact = items.length === 1;
      for (const item of items) {
        if (!choices.has(item.id) || exact) choices.set(item.id, { item, exact });
      }
    }
    function lookupId(id: string) {
      const item = byId.get(id);
      if (item) add([item]);
      else missing.add(id);
    }
    // Only match known records. No pasted URL or command is requested or executed.
    for (const text of input.split(/\r?\n/)) {
      const line = text.trim();
      if (!line || processed.has(line)) continue;
      processed.add(line);
      if (byId.has(line)) {
        lookupId(line);
        continue;
      }
      const url = parseLink(line);
      if (url) {
        const matches = docs.get(linkKey(url));
        if (matches) {
          const precise = matches.filter((item) => item.sourceUrl === line);
          add(precise.length ? precise : matches);
          continue;
        }
        if (isVaultLink(url)) {
          const id = url.pathname.match(/\/(?:component|playground)\/([a-z0-9-]+)\/?$/i)?.[1];
          if (id) {
            lookupId(id);
            continue;
          }
          const slug = url.pathname.match(/\/kits\/([a-z0-9-]+)\/?$/)?.[1];
          if (slug) {
            const kit = kits.find((row) => row.slug === slug);
            const view = kit && readKit(kit, url.searchParams);
            if (!view || view.invalid || !view.selected.length) missing.add(line);
            view?.selected.forEach((item) => lookupId(item.id));
            continue;
          }
          if (packedPicks(url.searchParams) !== null) {
            missing.add(line);
            continue;
          }
          const ids = url.searchParams.get("pick")?.split(",").filter(Boolean);
          if (ids?.length) {
            ids.forEach(lookupId);
            continue;
          }
        }
        const target = commands.get("npx shadcn add " + line);
        if (target) {
          add(target);
          continue;
        }
        missing.add(line);
        continue;
      }
      const key = commandKey(line);
      const group = commands.get(key);
      if (group) {
        add(group);
        continue;
      }
      // A shadcn command can contain multiple registry items.
      const parts = key.match(/^npx shadcn add ([\w@./:-]+(?: [\w@./:-]+)+)$/);
      if (parts) {
        for (const target of parts[1].split(" ")) {
          const items = commands.get("npx shadcn add " + target);
          if (items) add(items);
          else missing.add(target);
        }
      } else missing.add(line);
    }
    return { choices: [...choices.values()], missing: [...missing] };
  };
}

export async function matchReferences(text: string) {
  const expanded = await expandReferences(text);
  // Shared lists already contain everything the review UI needs. No library JSON needed.
  const known = expanded.split("\n").map((id) => entryById.get(id));
  if (known.every((item) => item !== undefined)) {
    return { choices: known.map((item) => ({ item, exact: true })), missing: [] as string[] };
  }
  const catalog = await Promise.all(sources.map((s) => loadSourceEntries(s.id)));
  return indexReferences(catalog.flat())(expanded);
}

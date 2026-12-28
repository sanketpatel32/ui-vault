import { parseBlindTests, mergeBlindTests, type BlindSession } from "./blind-test";
import { entryById } from "./registry";
import {
  itemNoteLimit,
  parseCollections,
  parsePalettes,
  parseProjectDraft,
  parseSearches,
  parseSetups,
  type NamedQuery,
  type SavedSearch,
  type Collection,
} from "./store";

export function backupFilename(date = new Date()) {
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  return "ui-vault-" + day + ".json";
}

type Progress = { draft: string[]; shortlist: string[]; tests: BlindSession[] };
const emptyProgress: Progress = { draft: [], shortlist: [], tests: [] };

export function createBackup(
  saved: string[],
  collections: Collection[],
  searches?: SavedSearch[],
  setups?: NamedQuery[],
  progress?: Progress,
  palettes?: NamedQuery[],
) {
  return JSON.stringify({
    format: "ui-vault",
    version: 1,
    saved,
    collections,
    searches,
    setups,
    palettes,
    progress,
  });
}

function validIds(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((id) => typeof id === "string");
}

function readProgress(raw: unknown, unavailable: Set<string>): Progress {
  if (raw === undefined) return emptyProgress;
  if (
    !raw ||
    typeof raw !== "object" ||
    !("draft" in raw) ||
    !validIds(raw.draft) ||
    !("shortlist" in raw) ||
    !validIds(raw.shortlist) ||
    !("tests" in raw) ||
    !Array.isArray(raw.tests)
  )
    throw Error("The saved progress is invalid.");
  const draft = parseProjectDraft(raw.draft);
  const shortlist = [...new Set(raw.shortlist.filter((id) => entryById.has(id)))];
  const available = new Set(draft);
  for (const id of raw.draft) if (!available.has(id)) unavailable.add(id);
  for (const id of raw.shortlist) if (!entryById.has(id)) unavailable.add(id);
  const seen = new Set<string>();
  for (const test of raw.tests as BlindSession[]) {
    if (!test || typeof test.key !== "string" || seen.has(test.key) || !Array.isArray(test.rounds))
      throw Error("The blind test list is invalid.");
    seen.add(test.key);
    for (const row of test.rounds) {
      if (
        !row ||
        typeof row.a !== "string" ||
        typeof row.b !== "string" ||
        (row.pick != null && row.pick !== row.a && row.pick !== row.b)
      )
        throw Error("A comparison round is invalid.");
      for (const id of [row.a, row.b]) if (!entryById.get(id)?.previewKey) unavailable.add(id);
    }
  }
  return { draft, shortlist, tests: parseBlindTests(raw.tests) };
}

export function readBackup(text: string) {
  const data: unknown = JSON.parse(text);
  if (
    !data ||
    typeof data !== "object" ||
    !("format" in data) ||
    data.format !== "ui-vault" ||
    !("version" in data) ||
    data.version !== 1 ||
    !("saved" in data) ||
    !validIds(data.saved) ||
    !("collections" in data) ||
    !Array.isArray(data.collections)
  ) {
    throw Error("Choose a UI Vault backup in JSON format.");
  }
  const raw = "searches" in data ? data.searches : [];
  if (!Array.isArray(raw)) throw Error("The pinned search list is invalid.");
  const searches = parseSearches(raw);
  if (
    searches.length !== raw.length ||
    new Set(searches.map((s) => s.name.toLowerCase())).size !== searches.length
  )
    throw Error("A pinned search is invalid or duplicated.");
  const layouts = "setups" in data ? data.setups : [];
  if (!Array.isArray(layouts)) throw Error("The playground setup list is invalid.");
  const setups = parseSetups(layouts);
  if (
    setups.length !== layouts.length ||
    new Set(setups.map((s) => s.name.toLowerCase())).size !== setups.length
  )
    throw Error("A playground setup is invalid or duplicated.");
  const colors = "palettes" in data ? data.palettes : [];
  if (!Array.isArray(colors)) throw Error("The saved colors list is invalid.");
  const palettes = parsePalettes(colors);
  if (
    palettes.length !== colors.length ||
    new Set(palettes.map((item) => item.name.toLowerCase())).size !== palettes.length
  )
    throw Error("A saved palette or gradient is invalid or duplicated.");
  const projects = parseCollections(data.collections);
  const unavailable = new Set<string>();
  const names = new Set(projects.map((project) => project.name.toLowerCase()));
  if (projects.length !== data.collections.length || names.size !== projects.length)
    throw Error("This backup contains invalid or duplicate collections.");
  for (const row of data.collections as Collection[]) {
    if (
      !validIds(row.ids) ||
      row.name.length > 80 ||
      typeof row.notes !== "string" ||
      row.notes.length > 2000 ||
      row.id.length > 100
    )
      throw Error("A collection in this backup is invalid.");
    if (row.itemNotes !== undefined) {
      const ids = new Set(row.ids);
      if (
        !row.itemNotes ||
        typeof row.itemNotes !== "object" ||
        Array.isArray(row.itemNotes) ||
        Object.entries(row.itemNotes).some(
          ([id, note]) => !ids.has(id) || typeof note !== "string" || note.length > itemNoteLimit,
        )
      )
        throw Error("A component note in this backup is invalid.");
    }
    for (const id of row.ids) if (!entryById.has(id)) unavailable.add(id);
  }
  for (const id of data.saved) if (!entryById.has(id)) unavailable.add(id);
  return {
    saved: [...new Set(data.saved.filter((id) => entryById.has(id)))],
    collections: projects,
    searches,
    setups,
    palettes,
    progress: readProgress("progress" in data ? data.progress : undefined, unavailable),
    unavailable: unavailable.size,
  };
}

// Never overwrite a local project. Repeated imports of the same file are idempotent.
export function mergeBackup(
  data: ReturnType<typeof readBackup>,
  saved: string[],
  projects: Collection[],
  pins: SavedSearch[] = [],
  layouts: NamedQuery[] = [],
  progress: Progress = emptyProgress,
  colors: NamedQuery[] = [],
) {
  const existing = new Set(saved);
  const bookmarks = data.saved.filter((id) => !existing.has(id));
  const names = new Map(projects.map((c) => [c.name.toLowerCase(), c]));
  const ids = new Set(projects.map((c) => c.id));
  const additions: Collection[] = [];
  const renamed: string[] = [];
  for (const incoming of data.collections) {
    let name = incoming.name;
    let n = 1;
    for (;;) {
      const match = names.get(name.toLowerCase());
      if (!match) {
        const project = {
          ...incoming,
          name,
          id: ids.has(incoming.id) ? crypto.randomUUID() : incoming.id,
        };
        additions.push(project);
        names.set(name.toLowerCase(), project);
        ids.add(project.id);
        if (n > 1) renamed.push(name);
        break;
      }
      if (
        match.notes === incoming.notes &&
        match.ids.length === incoming.ids.length &&
        match.ids.every(
          (id, i) => id === incoming.ids[i] && match.itemNotes?.[id] === incoming.itemNotes?.[id],
        )
      )
        break;
      const suffix = " (" + ++n + ")";
      name = incoming.name.slice(0, 80 - suffix.length).trimEnd() + suffix;
    }
  }
  const searches = newQueries(data.searches, pins, renamed);
  const setups = newQueries(data.setups, layouts, renamed);
  const palettes = newQueries(data.palettes, colors, renamed);
  const drafts = new Set(progress.draft),
    selected = new Set(progress.shortlist);
  const draft = data.progress.draft.filter((id) => !drafts.has(id));
  const shortlist = data.progress.shortlist.filter((id) => !selected.has(id));
  const comparisons = mergeBlindTests(progress.tests, data.progress.tests);
  return {
    bookmarks,
    additions,
    renamed,
    searches,
    setups,
    palettes,
    draft,
    shortlist,
    comparisons,
  };
}

function newQueries(incoming: NamedQuery[], pins: NamedQuery[], renamed: string[]) {
  const queries = new Set(pins.map((p) => p.query));
  const titles = new Set(pins.map((p) => p.name.toLowerCase()));
  const searches: NamedQuery[] = [];
  for (const search of incoming) {
    if (queries.has(search.query)) continue;
    let name = search.name;
    let i = 1;
    while (titles.has(name.toLowerCase())) {
      const suffix = " (" + ++i + ")";
      name = search.name.slice(0, 64 - suffix.length).trimEnd() + suffix;
    }
    titles.add(name.toLowerCase());
    searches.push({ ...search, name });
    if (i > 1) renamed.push(name);
  }
  return searches;
}

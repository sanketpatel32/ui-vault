export type SourceId =
  | "reactbits"
  | "motionprimitives"
  | "fancy"
  | "numberflow"
  | "watermelon"
  | "aceternity"
  | "shadcn"
  | "magicui"
  | "animata"
  | "animateui"
  | "launchui"
  | "originui"
  | "cossui"
  | "cultui"
  | "kiboui"
  | "streamdown"
  | "genloaders"
  | "uisdk"
  | "wterm"
  | "skullet"
  | "easyui"
  | "editorcn"
  | "loadingdev"
  | "itshover"
  | "amicro"
  | "kokonutui"
  | "arcui"
  | "snapcn"
  | "beui"
  | "bklit"
  | "pdfcn"
  | "remocn"
  | "assistantui"
  | "baseui"
  | "radix"
  | "recharts"
  | "headlessui"
  | "tanstack"
  | "embla"
  | "daypicker"
  | "panels"
  | "dropzone"
  | "sonner"
  | "dndkit"
  | "affectui";

export type License = "mit" | "mit-commons-clause" | "free" | "freemium" | "paid";
export type PreviewMode = "live" | "linkout";
export type CategoryGroup = "components" | "blocks" | "templates";

export interface Source {
  id: SourceId;
  name: string;
  url: string;
  tagline: string;
  description: string;
  license: License;
  /** 'live' = free code we may vendor into src/showcase; 'linkout' = metadata + deep link only */
  previewMode: PreviewMode;
  stack: string[];
  /** default install command shown on the source page */
  install?: string;
  installLabel?: string;
  notes?: string;
  /** UI accent color for source badges */
  color: string;
}

export interface Category {
  slug: string;
  name: string;
  group: CategoryGroup;
  description: string;
}

export interface UIEntry {
  /** <sourceid>-<kebab-name>, globally unique */
  id: string;
  name: string;
  description: string;
  source: SourceId;
  /** deep link to the component on the source site */
  sourceUrl: string;
  /** the source's own category, verbatim */
  sourceCategory: string;
  /** exactly one primary category slug from categories.ts */
  category: string;
  tags: string[];
  license: License;
  previewMode: PreviewMode;
  /** per-component install/copy command */
  install?: string;
  /** lazy-import key into src/showcase — live previews only */
  previewKey?: string;
  featured?: boolean;
  /** Display order of illustrated covers stored in public/covers by entry id. */
  cover?: number;
}

/**
 * The bundled projection of a registry entry: everything except the two fields
 * only detail pages need (`install`, `sourceUrl`). The full record ships as
 * public/registry/<source>.json and is fetched on demand.
 */
export type EntrySummary = Omit<UIEntry, "install" | "sourceUrl"> & { thumbnail?: boolean };

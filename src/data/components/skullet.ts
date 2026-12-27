// https://skullet.lochie.me — MIT (github.com/lochie/skullet). Cataloged 2026-11-22 at v0.0.3 (early — expect churn).
import type { UIEntry } from "../types";

export const skullet: UIEntry[] = [
  {
    id: "skullet-skeleton",
    previewKey: "skullet-skeleton",
    name: "Skeleton",
    description:
      "Measure content to generate a matching skeleton. Try loaded, loading, empty and error states in a file list, retry a failed load and compare shimmer, pulse and static placeholders.",
    source: "skullet",
    sourceUrl: "https://skullet.lochie.me",
    sourceCategory: "Components",
    category: "feedback",
    tags: ["skullet", "skeleton", "loading", "empty-state", "error", "retry", "project-zip"],
    license: "mit",
    previewMode: "live",
    install: "npm install skullet",
  },
];

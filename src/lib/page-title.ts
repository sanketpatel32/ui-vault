import { kits } from "@/data/kits";
import type { SourceId } from "@/data";
import { categoryBySlug, entryById, sourceById } from "@/lib/registry";

const APP_NAME = "UI Vault";

function segment(pathname: string, prefix: string): string | null {
  if (!pathname.startsWith(prefix)) return null;
  const rest = pathname.slice(prefix.length).replace(/\/+$/, "");
  if (!rest || rest.includes("/")) return null;
  try {
    return decodeURIComponent(rest);
  } catch {
    return rest;
  }
}

/** Human-readable page name for a router pathname (basename already stripped). */
export function pageName(pathname: string): string {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return "Home";
  if (path === "/browse") return "Explore";
  if (path === "/kits") return "Starter kits";
  const kit = segment(path, "/kits/");
  if (kit !== null) return kits.find((k) => k.slug === kit)?.name ?? "Unknown starter kit";
  if (path === "/colors") return "Color Lab";
  if (path === "/charts") return "Chart Studio";
  if (path === "/shortlist") return "Shortlist";
  if (path === "/favorites") return "Saved";
  if (path === "/collections") return "Collections";
  if (segment(path, "/collections/")) return "Collection";
  if (path === "/recent") return "Recently viewed";
  if (path === "/libraries/compare") return "Compare libraries";
  if (path === "/libraries") return "Libraries";

  const demoId = segment(path, "/playground/");
  if (demoId) return (entryById.get(demoId)?.name ?? "Unknown component") + " · Playground";
  const entryId = segment(path, "/component/");
  if (entryId !== null) return entryById.get(entryId)?.name ?? "Unknown component";

  const slug = segment(path, "/c/");
  if (slug !== null) return categoryBySlug.get(slug)?.name ?? "Unknown category";

  const sourceId = segment(path, "/source/");
  if (sourceId !== null) return sourceById.get(sourceId as SourceId)?.name ?? "Unknown source";

  return "Page not found";
}

export function pageTitle(pathname: string): string {
  const name = pageName(pathname);
  return name === "Home" ? APP_NAME : `${name} · ${APP_NAME}`;
}

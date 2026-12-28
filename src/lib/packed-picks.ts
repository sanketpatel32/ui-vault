import { use, useEffect, useState } from "react";

// Only compress the ordered IDs. All other URL settings keep their normal form.
const marker = "z.";
export const maxLinkLength = 7200;
let dictionary: Promise<typeof import("./pick-index")> | undefined;
function loadDictionary() {
  return (dictionary ??= import("./pick-index"));
}

// Resolve indexed links in memory. The router keeps the original, refreshable URL.
// Reuse a single promise so editing a selection doesn't remount its controls.
export function useIndexedPicks(code: string | null) {
  if (!code?.startsWith("i.") || code.length > maxLinkLength) return;
  const index = use(loadDictionary());
  try {
    return index.expandIndexedPicks(code);
  } catch {
    return;
  }
}
const validIds = /^[a-z0-9-]+(?:,[a-z0-9-]+)*$/;
export function packedPicks(params: URLSearchParams) {
  const value = params.get("pick");
  if (value?.startsWith("i.")) return value;
  return value?.startsWith(marker) ? value.slice(marker.length) : null;
}

export async function compactPicks(href: string) {
  const url = new URL(href);
  const ids = url.searchParams.get("pick");
  if (!ids || ids.length < 160 || !validIds.test(ids)) return href;
  const index = await loadDictionary().catch(() => null);
  const code = index?.indexedPicks(ids);
  if (code && code.length <= maxLinkLength) {
    url.searchParams.set("pick", code);
    return url.href.length < href.length ? url.href : href;
  }
  if (ids.length > maxLinkLength) return href;
  if (typeof CompressionStream === "undefined" || typeof DecompressionStream === "undefined")
    return href;
  const compressed = new Blob([ids]).stream().pipeThrough(new CompressionStream("deflate"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  const encoded = btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  url.searchParams.set("pick", marker + encoded);
  return url.href.length < href.length ? url.href : href;
}

// Keep the current full URL usable while loading, including after a selection change.
export function useCompactLink(href: string) {
  const [result, setResult] = useState<{ href: string; short: string }>();
  useEffect(() => {
    if (href.length < 160) return;
    let active = true;
    compactPicks(href)
      .then((short) => {
        if (active && short !== href) setResult({ href, short });
      })
      .catch(() => {
        /* Keep the original link. */
      });
    return () => {
      active = false;
    };
  }, [href]);
  return result?.href === href ? result.short : href;
}

export async function unpackPicks(code: string) {
  if (code.startsWith("i.") && code.length <= maxLinkLength)
    return (await loadDictionary()).expandIndexedPicks(code);
  if (code.length > maxLinkLength || !/^[a-z0-9_-]+$/i.test(code))
    throw Error("Invalid component list.");
  const bytes = Uint8Array.from(atob(code.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
  const reader = stream.getReader();
  const text = new TextDecoder("utf-8", { fatal: true });
  let ids = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (ids.length + value.byteLength > maxLinkLength) {
      await reader.cancel();
      throw Error("This list is too large.");
    }
    ids += text.decode(value);
  }
  if (!validIds.test(ids)) throw Error("Invalid component list.");
  return ids;
}

// Only compress the ordered IDs. All other URL settings keep their normal form.
const marker = "z.";
const maxLength = 7200;
const validIds = /^[a-z0-9-]+(?:,[a-z0-9-]+)*$/;
export function packedPicks(params: URLSearchParams) {
  const value = params.get("pick");
  return value?.startsWith(marker) ? value.slice(marker.length) : null;
}

export async function compactPicks(href: string) {
  const url = new URL(href);
  const ids = url.searchParams.get("pick");
  if (
    !ids ||
    ids.length < 160 ||
    ids.length > maxLength ||
    !validIds.test(ids) ||
    typeof CompressionStream === "undefined" ||
    typeof DecompressionStream === "undefined"
  )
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

export async function unpackPicks(code: string) {
  if (code.length > maxLength || !/^[a-z0-9_-]+$/i.test(code))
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
    if (ids.length + value.byteLength > maxLength) {
      await reader.cancel();
      throw Error("This list is too large.");
    }
    ids += text.decode(value);
  }
  if (!validIds.test(ids)) throw Error("Invalid component list.");
  return ids;
}

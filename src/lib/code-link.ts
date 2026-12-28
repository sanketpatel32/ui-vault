export type CodeRequest = { file: string; lines: string | null };

export function codeRequest(search: string): CodeRequest | undefined {
  const params = new URLSearchParams(search);
  const file = params.get("code");
  return file ? { file, lines: params.get("lines") } : undefined;
}

// Resolve only against files offered in the current demo's file picker.
export function fileKey(path: string) {
  return (path.startsWith("src/") ? "project/" : "local/") + path.split("/").at(-1);
}

export function lineRange(value: string, length: number) {
  const match = /^([1-9]\d{0,5})-([1-9]\d{0,5})$/.exec(value);
  if (!match) return;
  const first = Number(match[1]);
  const last = Number(match[2]);
  if (last >= first && last <= length) return { first, last };
}

export function codeLink(base: URL, id: string, file: string, range: string) {
  const url = new URL("component/" + id, base);
  url.searchParams.set("code", fileKey(file));
  url.searchParams.set("lines", range);
  return url.href;
}

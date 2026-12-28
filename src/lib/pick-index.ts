import raw from "@/data/selection-ids.generated.txt?raw";

// The generator only appends. Never use the current catalog sort order for links.
const ids = raw.trim().split(/\r?\n/);
const positions = new Map(ids.map((id, position) => [id, position]));

export function indexedPicks(selection: string) {
  const numbers = selection.split(",").map((id) => positions.get(id));
  const parts = ["i", numbers.length.toString(36)];
  for (let i = 0; i < numbers.length; i++) {
    const start = numbers[i];
    if (start === undefined) return;
    let end = start;
    const step = numbers[i + 1] === start - 1 ? -1 : 1;
    while (numbers[i + 1] === end + step) {
      end += step;
      i++;
    }
    parts.push(start.toString(36) + (start === end ? "" : "-" + end.toString(36)));
  }
  return parts.join(".");
}

export function expandIndexedPicks(code: string, limit: number) {
  const [, count, ...groups] = code.split(".");
  const expected = parseInt(count, 36);
  if (!/^[a-z0-9]{1,4}$/.test(count) || !expected || expected > ids.length)
    throw Error("Invalid selection size.");
  const result: string[] = [];
  let size = 0;
  for (const group of groups) {
    if (!/^[a-z0-9]{1,4}(-[a-z0-9]{1,4})?$/.test(group)) throw Error("Invalid selection range.");
    const [first, last = first] = group.split("-").map((value) => parseInt(value, 36));
    if (
      first >= ids.length ||
      last >= ids.length ||
      result.length + Math.abs(last - first) + 1 > expected
    )
      throw Error("Unknown component position.");
    for (let i = first; ; i += first < last ? 1 : -1) {
      size += ids[i].length + (result.length ? 1 : 0);
      if (size > limit) throw Error("This list is too large.");
      result.push(ids[i]);
      if (i === last) break;
    }
  }
  if (result.length !== expected) throw Error("Incomplete selection.");
  return result.join(",");
}

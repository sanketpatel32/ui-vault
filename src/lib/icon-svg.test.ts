import { test, expect, vi } from "vite-plus/test";
import { customizeSvg, loadIcon } from "./icon-svg";

test("icon export retains source attribution and inner geometry", () => {
  const original =
    '<!-- Apache-2.0 -->\n<svg width="48" height="48" fill="currentColor"><path width="48" stroke="currentColor"/></svg>';
  expect(customizeSvg(original, 20, "#112233")).toBe(
    '<!-- Apache-2.0 -->\n<svg width="20" height="20" fill="#112233"><path width="48" stroke="#112233"/></svg>',
  );
  expect(customizeSvg(original, 48, "")).toBe(original);
});
test("icon downloads reject missing files and non-registry paths, and work on subpaths", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response("missing", { status: 404 }))
    .mockResolvedValueOnce(new Response("<html>fallback</html>"))
    .mockResolvedValueOnce(new Response('<svg width="48"></svg>'));
  vi.stubGlobal("fetch", fetch);
  try {
    await expect(loadIcon("../not-an-icon")).rejects.toThrow();
    await expect(loadIcon("heart")).rejects.toThrow();
    await expect(loadIcon("heart")).rejects.toThrow();
    expect(await loadIcon("heart", { base: "/ui-vault/" })).toBe('<svg width="48"></svg>');
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.lastCall?.[0]).toBe("/ui-vault/itshover/heart.svg");
  } finally {
    vi.unstubAllGlobals();
  }
});

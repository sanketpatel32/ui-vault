import { expect, test } from "vite-plus/test";
import { appURL, newerRelease } from "./release";

test("update offers compare complete version numbers and ignore fallbacks or older releases", () => {
  expect(newerRelease("0.100.0\n", "0.99.0")).toBe("0.100.0");
  expect(newerRelease("1.0.0", "0.105.1")).toBe("1.0.0");
  for (const text of ["0.105.1", "0.99.0", "0.105.0", "<!doctype html>", "1.0.0 /other", ""])
    expect(newerRelease(text, "0.105.1")).toBeNull();
});

test("fresh loads preserve the selected route, filters, project order and hash", () => {
  const base = "/ui-vault/";
  const origin = "https://example.org";
  const url = new URL(
    appURL(
      origin + base + "builder/?pick=radix-tabs%2Cradix-switch&split=row-45&__uv=test#preview",
      base,
    ),
  );
  expect(url.pathname).toBe(base + "builder");
  expect([...url.searchParams]).toEqual([
    ["pick", "radix-tabs,radix-switch"],
    ["split", "row-45"],
  ]);
  expect(url.hash).toBe("#preview");
  expect(appURL(origin + base + "?__uv=123", base)).toBe(origin + base);
  expect(appURL(origin + base + "?pick=i.2.0-1", base)).toBe(origin + base + "?pick=i.2.0-1");
});

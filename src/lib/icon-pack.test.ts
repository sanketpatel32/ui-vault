import { expect, test, vi } from "vite-plus/test";
import { strFromU8, unzipSync } from "fflate";
import { buildPack, createIconPack } from "./icon-pack";

const svg =
  '<!-- Apache-2.0 -->\n<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 32 32" fill="currentColor"><rect width="48" height="48"/></svg>\n';
const license = "Apache License\nVersion 2.0";
const options = { size: 32, color: "#1212ee" };
test("ZIP keeps the exact license, inner geometry and a unique sprite symbol per selected icon", () => {
  const archive = unzipSync(
    buildPack(
      new Map([
        ["star", svg],
        ["arrow-back", svg],
      ]),
      license,
      options,
    ),
  );
  expect(Object.keys(archive).sort()).toEqual([
    "LICENSE.txt",
    "README.md",
    "icons/arrow-back.svg",
    "icons/star.svg",
    "sprite.svg",
  ]);
  expect(strFromU8(archive["LICENSE.txt"])).toBe(license);
  expect(strFromU8(archive["icons/star.svg"])).toContain(
    'width="32" height="32" viewBox="0 0 32 32" fill="#1212ee"',
  );
  const sprite = strFromU8(archive["sprite.svg"]);
  expect(sprite).toContain('<symbol id="itshover-star" viewBox="0 0 32 32" fill="#1212ee">');
  expect(sprite).toContain('<rect width="48" height="48"/>');
  expect(sprite.match(/<symbol /g)).toHaveLength(2);
  expect(strFromU8(archive["README.md"])).toContain("./sprite.svg#itshover-star");
});
test("invalid data or filenames cannot produce an archive", () => {
  for (const slug of ["../x", "foo/bar", "a.svg", ""]) {
    expect(() => buildPack(new Map([[slug, svg]]), license, options)).toThrow();
  }
  expect(() => buildPack(new Map([["x", svg]]), "", options)).toThrow();
  expect(() => buildPack(new Map([["x", svg]]), license, { ...options, color: '"bad' })).toThrow();
  expect(() => buildPack(new Map([["x", "fallback"]]), license, options)).toThrow();
});
test("batch requests deduplicate and do not return a partial archive on failure", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(license))
    .mockResolvedValueOnce(new Response(svg))
    .mockResolvedValueOnce(new Response("missing", { status: 404 }));
  vi.stubGlobal("fetch", fetch);
  try {
    await expect(
      createIconPack(["star", "star", "heart"], options, new AbortController().signal),
    ).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(3);
  } finally {
    vi.unstubAllGlobals();
  }
});

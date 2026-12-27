import { expect, test } from "vite-plus/test";
import { demoSamples, sampleFor } from "./demo-media";
import { entryById } from "./registry";

test("preview replacements stay local and use only existing artwork and captures", () => {
  const files = import.meta.glob(
    ["../../public/demo-samples/*.svg", "../../public/covers/*.webp"],
    { query: "?url", import: "default" },
  );
  for (const [key, paths] of Object.entries(demoSamples)) {
    expect(entryById.get(key)?.previewKey).toBe(key);
    for (const [src, [file, alt]] of Object.entries(paths)) {
      expect(Object.hasOwn(files, "../../public/" + file), file).toBe(true);
      const sample = sampleFor(key, src, "/ui-vault/")!;
      expect(sample).toEqual({ src: "/ui-vault/" + file, alt });
      expect(sampleFor(key, sample.src, "/ui-vault/")).toBeUndefined();
    }
  }
});

test("unrelated image failures and prototype names never get replaced", () => {
  expect(sampleFor("other", "/basic-img.png", "/")).toBeUndefined();
  expect(sampleFor("cultui-minimal-card", "/other.png", "/")).toBeUndefined();
  expect(sampleFor("__proto__", "constructor", "/")).toBeUndefined();
  expect(sampleFor("cultui-minimal-card", "constructor", "/")).toBeUndefined();
});

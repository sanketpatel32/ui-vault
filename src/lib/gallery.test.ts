import { test, expect } from "vite-plus/test";
import { strFromU8, unzipSync } from "fflate";
import {
  galleryAssets,
  galleryIssue,
  gallerySource,
  movePhoto,
  processPhoto,
  scaledSize,
  type GallerySpec,
} from "./gallery";
import { galleryArchive } from "./project-archive";
import template from "@/showcase/embla/thumbnail-gallery/preview.tsx?raw";

const spec: GallerySpec = {
  title: 'A </script> "title"',
  slides: [
    { src: "data:image/webp;base64,AQID", alt: "Lake", caption: "First" },
    { src: "data:image/png;base64,BAUG", alt: "Peaks", caption: "Second" },
  ],
  fit: "contain",
  shape: "portrait",
};

test("gallery exports keep captions and images in the edited order without local identifiers", async () => {
  const slides = movePhoto(spec.slides, 1, -1).map((slide) => ({
    ...slide,
    key: "internal-id",
    name: "private.png",
  }));
  const edited = { ...spec, slides };
  expect(movePhoto(slides, 0, -1)).toBe(slides);
  expect(spec.slides[0].caption).toBe("First");
  const code = gallerySource(template, edited);
  expect(code).not.toMatch(/internal-id|private.png|<\/script>|Studio prints/);
  expect(code).toContain("data:image/png;base64,BAUG");
  expect(code.indexOf("Peaks")).toBeLessThan(code.indexOf("Lake"));
  const blob = await galleryArchive(edited, "dark");
  const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  const source = strFromU8(files["src/examples/embla-thumbnail-gallery.tsx"]);
  expect([...files["public/gallery/slide-1.png"]]).toEqual([4, 5, 6]);
  expect([...files["public/gallery/slide-2.webp"]]).toEqual([1, 2, 3]);
  expect(source).toContain("./gallery/slide-1.png");
  expect(source).not.toMatch(/data:image|private.png|internal-id|<\/script>/);
  expect(JSON.parse(strFromU8(files["package.json"])).dependencies["embla-carousel-react"]).toBe(
    "8.6.0",
  );
  expect(strFromU8(files["index.html"])).toContain('class="dark"');
});

test("empty, incomplete, oversized and remote galleries cannot make a misleading ZIP", async () => {
  expect(galleryIssue([])).toContain("Add an image");
  expect(galleryIssue(Array(13).fill(spec.slides[0]))).toContain("12");
  expect(() =>
    gallerySource(template, { ...spec, slides: [{ ...spec.slides[0], alt: "  " }] }),
  ).toThrow(/alt text/);
  expect(() =>
    galleryAssets({ ...spec, slides: [{ ...spec.slides[0], src: "https://example.org/1.png" }] }),
  ).toThrow(/local/);
  await expect(
    processPhoto(new File(["invalid"], "image.svg", { type: "image/svg+xml" })),
  ).rejects.toThrow(/JPEG/);
});

test("exports preserve aspect ratio and never upscale small inputs", () => {
  expect(scaledSize(4000, 3000)).toEqual({ width: 2048, height: 1536 });
  expect(scaledSize(800, 900)).toEqual({ width: 800, height: 900 });
  expect(scaledSize(1, 5000)).toEqual({ width: 1, height: 2048 });
});

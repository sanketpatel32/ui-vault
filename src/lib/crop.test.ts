import { afterEach, expect, test, vi } from "vite-plus/test";
import { cropPNG, cropSizes } from "./crop";

afterEach(() => vi.unstubAllGlobals());

test("only the avatar has a circular mask and every preset draws the selected pixels at its advertised dimensions", async () => {
  const image = {} as HTMLImageElement;
  const area = { x: 7, y: 14, width: 143, height: 143 };
  for (const size of cropSizes) {
    const ctx = { arc: vi.fn(), clip: vi.fn(), drawImage: vi.fn() };
    const canvas = {
      getContext: () => ctx,
      width: 0,
      height: 0,
      toBlob: (done: BlobCallback, type: string) => done(new Blob([], { type })),
    };
    vi.stubGlobal("document", { createElement: () => canvas });
    const png = await cropPNG(image, area, size);
    expect(png.type).toBe("image/png");
    expect([canvas.width, canvas.height]).toEqual([size.width, size.height]);
    expect(ctx.drawImage).toHaveBeenCalledWith(
      image,
      7,
      14,
      143,
      143,
      0,
      0,
      size.width,
      size.height,
    );
    if (size.name === "Avatar") {
      expect(ctx.arc).toHaveBeenCalledWith(256, 256, 256, 0, Math.PI * 2);
      expect(ctx.clip).toHaveBeenCalledBefore(ctx.drawImage);
    } else expect(ctx.clip).not.toHaveBeenCalled();
  }
});
test("a failed encoder cannot create an empty download", async () => {
  const canvas = {
    getContext: () => ({ drawImage: vi.fn() }),
    toBlob: (done: BlobCallback) => done(null),
  };
  vi.stubGlobal("document", { createElement: () => canvas });
  await expect(
    cropPNG({} as HTMLImageElement, { x: 0, y: 0, width: 1, height: 1 }, cropSizes[1]),
  ).rejects.toThrow("PNG encoding failed");
});

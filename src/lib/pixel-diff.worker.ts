import { diffIssue, markChanges, type DiffRequest, type DiffResult } from "./pixel-diff";

async function compare({ before, after, tolerance }: DiffRequest): Promise<DiffResult> {
  const first = await createImageBitmap(before);
  const { width, height } = first;
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("Canvas unavailable");
  ctx.drawImage(first, 0, 0);
  first.close();
  const a = ctx.getImageData(0, 0, width, height);
  ctx.clearRect(0, 0, width, height);
  const second = await createImageBitmap(after);
  const error = diffIssue({ width, height }, second);
  if (error) {
    second.close();
    return { error };
  }
  ctx.drawImage(second, 0, 0);
  second.close();
  const changed = markChanges(a.data, ctx.getImageData(0, 0, width, height).data, tolerance);
  ctx.putImageData(a, 0, 0);
  return { changed, png: await canvas.convertToBlob({ type: "image/png" }) };
}

self.onmessage = (event: MessageEvent<DiffRequest>) => {
  void compare(event.data).then(
    (result) => self.postMessage(result),
    () =>
      self.postMessage({
        error: "Couldn’t compare these images. Try smaller screenshots or return to the slider.",
      }),
  );
};

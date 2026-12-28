import { useEffect, useRef, useState } from "react";
import { useImageTransfer } from "./image-transfer";
import { decodePhoto } from "@/lib/gallery";

export type Photo = { file: File; src: string; width: number; height: number };

// Each picker owns its URL. Reversing the comparison only changes the order of
// the images on screen, so both original files continue to work after a swap.
export function useLocalPhoto(acceptTransfers = true) {
  const [photo, setPhoto] = useState<Photo>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.src);
    },
    [photo],
  );
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  async function choose(file: File) {
    const ticket = ++request.current;
    setBusy(true);
    setError("");
    try {
      const image = await decodePhoto(file);
      const { width, height } = image;
      image.close();
      if (ticket === request.current)
        setPhoto({ file, src: URL.createObjectURL(file), width, height });
    } catch (err) {
      if (ticket === request.current) setError((err as Error).message);
    } finally {
      if (ticket === request.current) setBusy(false);
    }
  }
  function clear() {
    request.current++;
    setPhoto(undefined);
    setError("");
    setBusy(false);
  }
  useImageTransfer((files) => void choose(files[0]), acceptTransfers);
  return { photo, choose, clear, error, busy };
}

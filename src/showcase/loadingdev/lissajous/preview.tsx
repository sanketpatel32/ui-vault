// https://loading.dev/spinners/lissajous · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Lissajous, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor name="Lissajous" spinner={Lissajous} duration={SPINNER_MOTION["lissajous"]} />
  );
}

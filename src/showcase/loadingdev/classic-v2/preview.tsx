// https://loading.dev/spinners/classic-v2 · loading-dev 0.6.2 (MIT) · 2026-12-27
import { ClassicV2, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor name="ClassicV2" spinner={ClassicV2} duration={SPINNER_MOTION["classic-v2"]} />
  );
}

// https://loading.dev/spinners/circular-dots · loading-dev 0.6.2 (MIT) · 2026-12-27
import { CircularDots, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor
      name="CircularDots"
      spinner={CircularDots}
      duration={SPINNER_MOTION["circular-dots"]}
    />
  );
}

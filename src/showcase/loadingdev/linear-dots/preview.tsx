// https://loading.dev/spinners/linear-dots · loading-dev 0.6.2 (MIT) · 2026-12-27
import { LinearDots, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor
      name="LinearDots"
      spinner={LinearDots}
      duration={SPINNER_MOTION["linear-dots"]}
    />
  );
}

// https://loading.dev/spinners/bouncing-dots · loading-dev 0.6.2 (MIT) · 2026-12-27
import { BouncingDots, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor
      name="BouncingDots"
      spinner={BouncingDots}
      duration={SPINNER_MOTION["bouncing-dots"]}
    />
  );
}

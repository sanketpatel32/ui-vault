// https://loading.dev/spinners/arc · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Arc, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Arc" spinner={Arc} duration={SPINNER_MOTION["arc"]} />;
}

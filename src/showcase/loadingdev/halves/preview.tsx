// https://loading.dev/spinners/halves · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Halves, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Halves" spinner={Halves} duration={SPINNER_MOTION["halves"]} />;
}

// https://loading.dev/spinners/diamond · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Diamond, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Diamond" spinner={Diamond} duration={SPINNER_MOTION["diamond"]} />;
}

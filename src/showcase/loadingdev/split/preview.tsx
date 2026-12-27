// https://loading.dev/spinners/split · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Split, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Split" spinner={Split} duration={SPINNER_MOTION["split"]} />;
}

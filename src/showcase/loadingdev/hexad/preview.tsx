// https://loading.dev/spinners/hexad · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Hexad, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Hexad" spinner={Hexad} duration={SPINNER_MOTION["hexad"]} />;
}

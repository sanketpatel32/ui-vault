// https://loading.dev/spinners/tide · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Tide, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Tide" spinner={Tide} duration={SPINNER_MOTION["tide"]} />;
}

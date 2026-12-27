// https://loading.dev/spinners/vortex · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Vortex, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Vortex" spinner={Vortex} duration={SPINNER_MOTION["vortex"]} />;
}

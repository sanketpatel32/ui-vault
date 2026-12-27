// https://loading.dev/spinners/chevrons · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Chevrons, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Chevrons" spinner={Chevrons} duration={SPINNER_MOTION["chevrons"]} />;
}

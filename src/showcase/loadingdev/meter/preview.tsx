// https://loading.dev/spinners/meter · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Meter, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Meter" spinner={Meter} duration={SPINNER_MOTION["meter"]} />;
}

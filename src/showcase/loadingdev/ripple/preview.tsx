// https://loading.dev/spinners/ripple · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Ripple, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Ripple" spinner={Ripple} duration={SPINNER_MOTION["ripple"]} />;
}

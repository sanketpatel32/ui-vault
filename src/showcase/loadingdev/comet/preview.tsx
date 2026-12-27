// https://loading.dev/spinners/comet · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Comet, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Comet" spinner={Comet} duration={SPINNER_MOTION["comet"]} />;
}

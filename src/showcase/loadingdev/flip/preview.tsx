// https://loading.dev/spinners/flip · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Flip, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Flip" spinner={Flip} duration={SPINNER_MOTION["flip"]} />;
}

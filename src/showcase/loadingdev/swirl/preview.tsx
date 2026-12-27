// https://loading.dev/spinners/swirl · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Swirl, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Swirl" spinner={Swirl} duration={SPINNER_MOTION["swirl"]} />;
}

// https://loading.dev/spinners/loop · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Loop, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Loop" spinner={Loop} duration={SPINNER_MOTION["loop"]} />;
}

// https://loading.dev/spinners/clock · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Clock, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Clock" spinner={Clock} duration={SPINNER_MOTION["clock"]} />;
}

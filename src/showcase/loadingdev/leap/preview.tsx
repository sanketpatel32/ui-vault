// https://loading.dev/spinners/leap · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Leap, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Leap" spinner={Leap} duration={SPINNER_MOTION["leap"]} />;
}

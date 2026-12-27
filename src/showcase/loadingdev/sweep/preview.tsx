// https://loading.dev/spinners/sweep · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Sweep, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Sweep" spinner={Sweep} duration={SPINNER_MOTION["sweep"]} />;
}

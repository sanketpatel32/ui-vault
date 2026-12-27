// https://loading.dev/spinners/trace · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Trace, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Trace" spinner={Trace} duration={SPINNER_MOTION["trace"]} />;
}

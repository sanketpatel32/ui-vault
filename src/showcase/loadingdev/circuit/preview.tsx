// https://loading.dev/spinners/circuit · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Circuit, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Circuit" spinner={Circuit} duration={SPINNER_MOTION["circuit"]} />;
}

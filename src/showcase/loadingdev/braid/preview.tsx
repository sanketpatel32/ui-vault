// https://loading.dev/spinners/braid · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Braid, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Braid" spinner={Braid} duration={SPINNER_MOTION["braid"]} />;
}

// https://loading.dev/spinners/morph · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Morph, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Morph" spinner={Morph} duration={SPINNER_MOTION["morph"]} />;
}

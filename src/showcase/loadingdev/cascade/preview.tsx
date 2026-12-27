// https://loading.dev/spinners/cascade · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Cascade, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Cascade" spinner={Cascade} duration={SPINNER_MOTION["cascade"]} />;
}

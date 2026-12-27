// https://loading.dev/spinners/wave · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Wave, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Wave" spinner={Wave} duration={SPINNER_MOTION["wave"]} />;
}

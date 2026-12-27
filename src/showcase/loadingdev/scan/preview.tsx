// https://loading.dev/spinners/scan · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Scan, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Scan" spinner={Scan} duration={SPINNER_MOTION["scan"]} />;
}

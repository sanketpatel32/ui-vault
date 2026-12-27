// https://loading.dev/spinners/dual · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Dual, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Dual" spinner={Dual} duration={SPINNER_MOTION["dual"]} />;
}

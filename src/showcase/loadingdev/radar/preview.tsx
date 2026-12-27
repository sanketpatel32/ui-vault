// https://loading.dev/spinners/radar · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Radar, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Radar" spinner={Radar} duration={SPINNER_MOTION["radar"]} />;
}

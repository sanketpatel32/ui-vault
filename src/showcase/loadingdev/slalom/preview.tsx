// https://loading.dev/spinners/slalom · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Slalom, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Slalom" spinner={Slalom} duration={SPINNER_MOTION["slalom"]} />;
}

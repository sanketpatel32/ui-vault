// https://loading.dev/spinners/compass · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Compass, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Compass" spinner={Compass} duration={SPINNER_MOTION["compass"]} />;
}

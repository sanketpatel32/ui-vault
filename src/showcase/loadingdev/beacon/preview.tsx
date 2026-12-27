// https://loading.dev/spinners/beacon · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Beacon, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Beacon" spinner={Beacon} duration={SPINNER_MOTION["beacon"]} />;
}

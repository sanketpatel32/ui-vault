// https://loading.dev/spinners/pinwheel · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Pinwheel, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Pinwheel" spinner={Pinwheel} duration={SPINNER_MOTION["pinwheel"]} />;
}

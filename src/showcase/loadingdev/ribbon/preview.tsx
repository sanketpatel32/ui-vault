// https://loading.dev/spinners/ribbon · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Ribbon, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Ribbon" spinner={Ribbon} duration={SPINNER_MOTION["ribbon"]} />;
}

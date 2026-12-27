// https://loading.dev/spinners/umbra · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Umbra, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Umbra" spinner={Umbra} duration={SPINNER_MOTION["umbra"]} />;
}

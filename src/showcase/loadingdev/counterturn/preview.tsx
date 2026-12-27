// https://loading.dev/spinners/counterturn · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Counterturn, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor
      name="Counterturn"
      spinner={Counterturn}
      duration={SPINNER_MOTION["counterturn"]}
    />
  );
}

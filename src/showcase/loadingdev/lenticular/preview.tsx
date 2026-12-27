// https://loading.dev/spinners/lenticular · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Lenticular, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor name="Lenticular" spinner={Lenticular} duration={SPINNER_MOTION["lenticular"]} />
  );
}

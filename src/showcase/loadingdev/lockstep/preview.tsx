// https://loading.dev/spinners/lockstep · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Lockstep, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Lockstep" spinner={Lockstep} duration={SPINNER_MOTION["lockstep"]} />;
}

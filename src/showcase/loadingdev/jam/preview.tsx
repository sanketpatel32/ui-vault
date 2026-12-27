// https://loading.dev/spinners/jam · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Jam, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Jam" spinner={Jam} duration={SPINNER_MOTION["jam"]} />;
}

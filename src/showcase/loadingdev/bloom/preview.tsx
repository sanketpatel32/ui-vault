// https://loading.dev/spinners/bloom · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Bloom, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Bloom" spinner={Bloom} duration={SPINNER_MOTION["bloom"]} />;
}

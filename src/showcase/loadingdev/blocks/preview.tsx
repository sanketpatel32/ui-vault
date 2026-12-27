// https://loading.dev/spinners/blocks · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Blocks, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Blocks" spinner={Blocks} duration={SPINNER_MOTION["blocks"]} />;
}

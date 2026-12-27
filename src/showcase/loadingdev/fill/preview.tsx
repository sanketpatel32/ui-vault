// https://loading.dev/spinners/fill · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Fill, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Fill" spinner={Fill} duration={SPINNER_MOTION["fill"]} />;
}

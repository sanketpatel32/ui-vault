// https://loading.dev/spinners/eclipse · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Eclipse, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Eclipse" spinner={Eclipse} duration={SPINNER_MOTION["eclipse"]} />;
}

// https://loading.dev/spinners/snake · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Snake, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Snake" spinner={Snake} duration={SPINNER_MOTION["snake"]} />;
}

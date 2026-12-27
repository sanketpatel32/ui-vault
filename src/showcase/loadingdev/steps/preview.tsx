// https://loading.dev/spinners/steps · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Steps, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Steps" spinner={Steps} duration={SPINNER_MOTION["steps"]} />;
}

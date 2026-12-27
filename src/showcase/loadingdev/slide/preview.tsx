// https://loading.dev/spinners/slide · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Slide, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Slide" spinner={Slide} duration={SPINNER_MOTION["slide"]} />;
}

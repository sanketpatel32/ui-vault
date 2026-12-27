// https://loading.dev/spinners/glyph · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Glyph, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Glyph" spinner={Glyph} duration={SPINNER_MOTION["glyph"]} />;
}

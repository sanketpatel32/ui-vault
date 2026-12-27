// https://loading.dev/spinners/stencil · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Stencil, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Stencil" spinner={Stencil} duration={SPINNER_MOTION["stencil"]} />;
}

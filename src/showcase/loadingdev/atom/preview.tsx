// https://loading.dev/spinners/atom · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Atom, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Atom" spinner={Atom} duration={SPINNER_MOTION["atom"]} />;
}

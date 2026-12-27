// https://loading.dev/spinners/hourglass · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Hourglass, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return (
    <SpinnerEditor name="Hourglass" spinner={Hourglass} duration={SPINNER_MOTION["hourglass"]} />
  );
}

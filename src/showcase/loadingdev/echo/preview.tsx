// https://loading.dev/spinners/echo · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Echo, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Echo" spinner={Echo} duration={SPINNER_MOTION["echo"]} />;
}

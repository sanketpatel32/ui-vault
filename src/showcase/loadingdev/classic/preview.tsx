// https://loading.dev/spinners/classic · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Classic, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Classic" spinner={Classic} duration={SPINNER_MOTION["classic"]} />;
}

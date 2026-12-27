// https://loading.dev/spinners/offset · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Offset, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Offset" spinner={Offset} duration={SPINNER_MOTION["offset"]} />;
}

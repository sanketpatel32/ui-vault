// https://loading.dev/spinners/portal · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Portal, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Portal" spinner={Portal} duration={SPINNER_MOTION["portal"]} />;
}

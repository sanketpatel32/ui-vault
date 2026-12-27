// https://loading.dev/spinners/loading · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Loading, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Loading" spinner={Loading} duration={SPINNER_MOTION["loading"]} />;
}

// https://loading.dev/spinners/gather · loading-dev 0.6.2 (MIT) · 2026-12-27
import { Gather, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Gather" spinner={Gather} duration={SPINNER_MOTION["gather"]} />;
}

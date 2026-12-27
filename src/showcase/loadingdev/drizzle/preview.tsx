// https://loading.dev/spinners/drizzle · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Drizzle, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Drizzle" spinner={Drizzle} duration={SPINNER_MOTION["drizzle"]} />;
}

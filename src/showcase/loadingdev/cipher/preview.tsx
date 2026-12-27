// https://loading.dev/spinners/cipher · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Cipher, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Cipher" spinner={Cipher} duration={SPINNER_MOTION["cipher"]} />;
}

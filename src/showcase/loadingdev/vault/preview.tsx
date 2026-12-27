// https://loading.dev/spinners/vault · loading-dev 0.6.2 (MIT) · 2026-12-28
import { Vault, SPINNER_MOTION } from "loading-dev";
import { SpinnerEditor } from "@/components/spinner-editor";

export default function Preview() {
  return <SpinnerEditor name="Vault" spinner={Vault} duration={SPINNER_MOTION["vault"]} />;
}

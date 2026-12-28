import { SymmetricWave } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-symmetric-wave" indicator={SymmetricWave} />;
}

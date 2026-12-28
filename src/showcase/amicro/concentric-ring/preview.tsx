import { ConcentricRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-concentric-ring" indicator={ConcentricRing} />;
}

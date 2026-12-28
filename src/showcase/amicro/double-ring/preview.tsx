import { DoubleRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-double-ring" indicator={DoubleRing} />;
}

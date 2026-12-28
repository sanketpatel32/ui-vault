import { DualArc } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-dual-arc" indicator={DualArc} />;
}

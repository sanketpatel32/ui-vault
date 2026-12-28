import { FadeArc } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-fade-arc" indicator={FadeArc} />;
}

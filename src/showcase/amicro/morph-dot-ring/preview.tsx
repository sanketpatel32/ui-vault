import { MorphDotRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-morph-dot-ring" indicator={MorphDotRing} />;
}

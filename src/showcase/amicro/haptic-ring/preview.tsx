import { HapticRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-haptic-ring" indicator={HapticRing} />;
}

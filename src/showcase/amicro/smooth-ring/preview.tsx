import { SmoothRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-smooth-ring" indicator={SmoothRing} />;
}

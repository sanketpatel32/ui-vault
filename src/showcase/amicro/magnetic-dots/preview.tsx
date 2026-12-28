import { MagneticDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-magnetic-dots" indicator={MagneticDots} />;
}

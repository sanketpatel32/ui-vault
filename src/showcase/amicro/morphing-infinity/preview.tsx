import { MorphingInfinity } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-morphing-infinity" indicator={MorphingInfinity} />;
}

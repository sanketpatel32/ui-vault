import { OrbitingDot } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-orbiting-dot" indicator={OrbitingDot} />;
}

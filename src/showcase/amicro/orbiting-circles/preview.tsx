import { OrbitingCircles } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-orbiting-circles" indicator={OrbitingCircles} />;
}

import { TwinOrbit } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-twin-orbit" indicator={TwinOrbit} />;
}

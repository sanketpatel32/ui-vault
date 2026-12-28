import { FluidDotOrbit } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-fluid-dot-orbit" indicator={FluidDotOrbit} />;
}

import { FluidDiamond } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-fluid-diamond" indicator={FluidDiamond} />;
}

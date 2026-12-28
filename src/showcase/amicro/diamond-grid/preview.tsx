import { DiamondGrid } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-diamond-grid" indicator={DiamondGrid} />;
}

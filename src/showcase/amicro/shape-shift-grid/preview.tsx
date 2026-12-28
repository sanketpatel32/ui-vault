import { ShapeShiftGrid } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-shape-shift-grid" indicator={ShapeShiftGrid} />;
}

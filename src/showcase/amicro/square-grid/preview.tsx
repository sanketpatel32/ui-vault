import { SquareGrid } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-square-grid" indicator={SquareGrid} />;
}

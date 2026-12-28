import { ConcentricSquares } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-concentric-squares" indicator={ConcentricSquares} />;
}

import { SpinningSquares } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-spinning-squares" indicator={SpinningSquares} />;
}

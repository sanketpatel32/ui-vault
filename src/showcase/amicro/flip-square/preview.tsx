import { FlipSquare } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-flip-square" indicator={FlipSquare} />;
}

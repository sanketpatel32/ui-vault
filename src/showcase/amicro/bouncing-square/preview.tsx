import { BouncingSquare } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bouncing-square" indicator={BouncingSquare} />;
}

import { PulseSquare } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-pulse-square" indicator={PulseSquare} />;
}

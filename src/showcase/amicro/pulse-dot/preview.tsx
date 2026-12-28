import { PulseDot } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-pulse-dot" indicator={PulseDot} />;
}

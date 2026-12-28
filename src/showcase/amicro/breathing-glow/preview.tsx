import { BreathingGlow } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-breathing-glow" indicator={BreathingGlow} />;
}

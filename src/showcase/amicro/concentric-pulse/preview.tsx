import { ConcentricPulse } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-concentric-pulse" indicator={ConcentricPulse} />;
}

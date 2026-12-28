import { ZigZagPulse } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-zig-zag-pulse" indicator={ZigZagPulse} />;
}

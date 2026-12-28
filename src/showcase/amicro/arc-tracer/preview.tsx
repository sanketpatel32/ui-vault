import { ArcTracer } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-arc-tracer" indicator={ArcTracer} />;
}

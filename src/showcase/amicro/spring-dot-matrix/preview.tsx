import { SpringDotMatrix } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-spring-dot-matrix" indicator={SpringDotMatrix} />;
}

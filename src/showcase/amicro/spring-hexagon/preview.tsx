import { SpringHexagon } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-spring-hexagon" indicator={SpringHexagon} />;
}

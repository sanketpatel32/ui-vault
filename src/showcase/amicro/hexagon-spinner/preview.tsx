import { HexagonSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-hexagon-spinner" indicator={HexagonSpinner} />;
}

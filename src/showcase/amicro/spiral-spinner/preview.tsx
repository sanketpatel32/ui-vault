import { SpiralSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-spiral-spinner" indicator={SpiralSpinner} />;
}

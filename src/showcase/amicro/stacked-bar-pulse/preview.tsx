import { StackedBarPulse } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-stacked-bar-pulse" indicator={StackedBarPulse} />;
}

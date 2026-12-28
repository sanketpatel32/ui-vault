import { ClockSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-clock-spinner" indicator={ClockSpinner} />;
}

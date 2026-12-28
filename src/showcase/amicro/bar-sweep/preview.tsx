import { BarSweep } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bar-sweep" indicator={BarSweep} />;
}

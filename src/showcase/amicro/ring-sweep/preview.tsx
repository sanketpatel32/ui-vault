import { RingSweep } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-ring-sweep" indicator={RingSweep} />;
}

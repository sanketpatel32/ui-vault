import { DashRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-dash-ring" indicator={DashRing} />;
}

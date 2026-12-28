import { DotsRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-dots-ring" indicator={DotsRing} />;
}

import { BreatheRing } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-breathe-ring" indicator={BreatheRing} />;
}

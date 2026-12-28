import { BobbingDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bobbing-dots" indicator={BobbingDots} />;
}

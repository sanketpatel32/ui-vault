import { SwappingDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-swapping-dots" indicator={SwappingDots} />;
}

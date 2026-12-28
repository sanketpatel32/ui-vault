import { LiquidDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-liquid-dots" indicator={LiquidDots} />;
}

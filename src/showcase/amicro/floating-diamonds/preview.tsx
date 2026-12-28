import { FloatingDiamonds } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-floating-diamonds" indicator={FloatingDiamonds} />;
}

import { MorphingBars } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-morphing-bars" indicator={MorphingBars} />;
}

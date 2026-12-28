import { SmoothDotShift } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-smooth-dot-shift" indicator={SmoothDotShift} />;
}

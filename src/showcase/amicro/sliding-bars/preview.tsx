import { SlidingBars } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-sliding-bars" indicator={SlidingBars} />;
}

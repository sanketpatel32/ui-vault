import { BouncingBars } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bouncing-bars" indicator={BouncingBars} />;
}

import { BarCascade } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bar-cascade" indicator={BarCascade} />;
}

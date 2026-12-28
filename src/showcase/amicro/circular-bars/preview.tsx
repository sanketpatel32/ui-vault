import { CircularBars } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-circular-bars" indicator={CircularBars} />;
}

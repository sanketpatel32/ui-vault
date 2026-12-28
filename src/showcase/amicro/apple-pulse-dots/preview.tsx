import { ApplePulseDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-apple-pulse-dots" indicator={ApplePulseDots} />;
}

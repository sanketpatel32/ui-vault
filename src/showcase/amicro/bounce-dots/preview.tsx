import { BounceDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bounce-dots" indicator={BounceDots} />;
}

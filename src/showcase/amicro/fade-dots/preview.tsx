import { FadeDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-fade-dots" indicator={FadeDots} />;
}

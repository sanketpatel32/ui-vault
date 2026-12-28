import { TextMorph } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-text-morph" indicator={TextMorph} />;
}

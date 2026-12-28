import { WaveDots } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-wave-dots" indicator={WaveDots} />;
}

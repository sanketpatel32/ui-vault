import { BouncingLines } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-bouncing-lines" indicator={BouncingLines} />;
}

import { DropDot } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-drop-dot" indicator={DropDot} />;
}

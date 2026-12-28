import { OrigamiShape } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-origami-shape" indicator={OrigamiShape} />;
}

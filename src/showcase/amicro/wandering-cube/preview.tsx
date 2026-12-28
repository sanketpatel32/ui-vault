import { WanderingCube } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-wandering-cube" indicator={WanderingCube} />;
}

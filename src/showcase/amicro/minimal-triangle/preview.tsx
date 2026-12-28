import { MinimalTriangle } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-minimal-triangle" indicator={MinimalTriangle} />;
}

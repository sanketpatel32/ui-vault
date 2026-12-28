import { RotatingTriangle } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-rotating-triangle" indicator={RotatingTriangle} />;
}

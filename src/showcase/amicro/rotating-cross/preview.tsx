import { RotatingCross } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-rotating-cross" indicator={RotatingCross} />;
}

import { ExpandingCross } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-expanding-cross" indicator={ExpandingCross} />;
}

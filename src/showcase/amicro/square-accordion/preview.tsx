import { SquareAccordion } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-square-accordion" indicator={SquareAccordion} />;
}

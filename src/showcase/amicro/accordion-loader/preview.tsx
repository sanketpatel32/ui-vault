import { AccordionLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-accordion-loader" indicator={AccordionLoader} />;
}

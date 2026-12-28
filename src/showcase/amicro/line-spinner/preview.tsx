import { LineSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-line-spinner" indicator={LineSpinner} />;
}

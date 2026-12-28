import { TripleDotSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-triple-dot-spinner" indicator={TripleDotSpinner} />;
}

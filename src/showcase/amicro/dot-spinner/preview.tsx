import { DotSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-dot-spinner" indicator={DotSpinner} />;
}

import { CrossSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-cross-spinner" indicator={CrossSpinner} />;
}

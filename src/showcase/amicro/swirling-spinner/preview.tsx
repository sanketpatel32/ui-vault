import { SwirlingSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-swirling-spinner" indicator={SwirlingSpinner} />;
}

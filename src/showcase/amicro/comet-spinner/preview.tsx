import { CometSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-comet-spinner" indicator={CometSpinner} />;
}

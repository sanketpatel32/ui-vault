import { SquareSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-square-spinner" indicator={SquareSpinner} />;
}

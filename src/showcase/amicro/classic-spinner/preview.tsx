import { ClassicSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-classic-spinner" indicator={ClassicSpinner} />;
}

import { MorphLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-morph-loader" indicator={MorphLoader} />;
}

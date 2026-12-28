import { NewtonsCradle } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-newtons-cradle" indicator={NewtonsCradle} />;
}

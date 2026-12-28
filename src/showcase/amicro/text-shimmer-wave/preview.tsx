import { TextShimmerWave } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-text-shimmer-wave" indicator={TextShimmerWave} />;
}

import { WavePhysicsLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-wave-physics-loader" indicator={WavePhysicsLoader} />;
}

import { WaveformLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-waveform-loader" indicator={WaveformLoader} />;
}

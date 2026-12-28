import { PumpingHeart } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-pumping-heart" indicator={PumpingHeart} />;
}

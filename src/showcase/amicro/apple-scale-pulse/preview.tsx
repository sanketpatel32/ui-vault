import { AppleScalePulse } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-apple-scale-pulse" indicator={AppleScalePulse} />;
}

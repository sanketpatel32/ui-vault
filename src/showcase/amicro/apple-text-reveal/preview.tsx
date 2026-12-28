import { AppleTextReveal } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-apple-text-reveal" indicator={AppleTextReveal} />;
}

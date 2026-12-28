import { TypingIndicator } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-typing-indicator" indicator={TypingIndicator} />;
}

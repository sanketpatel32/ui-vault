import { TerminalLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-terminal-loader" indicator={TerminalLoader} />;
}

import { AppIconLoad } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-app-icon-load" indicator={AppIconLoad} />;
}

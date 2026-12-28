import { WatchSpinner } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-watch-spinner" indicator={WatchSpinner} />;
}

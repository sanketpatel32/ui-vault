import { Skeleton } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-skeleton" indicator={Skeleton} />;
}

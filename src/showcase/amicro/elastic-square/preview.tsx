import { ElasticSquare } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-elastic-square" indicator={ElasticSquare} />;
}

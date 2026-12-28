import { FaceIDScan } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-face-id-scan" indicator={FaceIDScan} />;
}

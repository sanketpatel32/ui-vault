import { SkeletonLoader } from "./loader";
import { AmicroEditor } from "@/components/amicro-editor";

export default function Preview() {
  return <AmicroEditor id="amicro-skeleton-loader" indicator={SkeletonLoader} />;
}

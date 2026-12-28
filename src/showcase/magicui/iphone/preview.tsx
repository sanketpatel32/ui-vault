import { Iphone } from "./iphone";
import { DevicePreview } from "@/components/device-preview";

export default function Preview() {
  return (
    <DevicePreview device="iphone">
      {(src) => <Iphone src={src} className="w-full" />}
    </DevicePreview>
  );
}

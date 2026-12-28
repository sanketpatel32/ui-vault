import { Android } from "./android";
import { DevicePreview } from "@/components/device-preview";

export default function Preview() {
  return (
    <DevicePreview device="android">
      {(src) => <Android width={380} height={830} src={src} className="h-auto w-full" />}
    </DevicePreview>
  );
}

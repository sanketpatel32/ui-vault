import { Safari } from "./safari";
import { DevicePreview } from "@/components/device-preview";

export default function Preview() {
  return (
    <DevicePreview device="safari">
      {(src, custom) => (
        <Safari url={custom ? "Local preview" : "UI Vault"} imageSrc={src} className="w-full" />
      )}
    </DevicePreview>
  );
}

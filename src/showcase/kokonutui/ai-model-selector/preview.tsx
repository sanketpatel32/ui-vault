import ModelSelector from "./model-selector";

export default function Preview() {
  // The menu opens above the control. Keep its first row reachable in short preview frames.
  return <ModelSelector defaultOpen className="max-w-80 pt-[22rem] max-[22rem]:pt-[24rem]" />;
}

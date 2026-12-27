import { FadeDown } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="fade-down" effect={FadeDown} />;
}

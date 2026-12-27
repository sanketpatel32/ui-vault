import { FadeUp } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="fade-up" effect={FadeUp} />;
}

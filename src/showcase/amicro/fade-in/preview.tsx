import { FadeIn } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="fade-in" effect={FadeIn} />;
}

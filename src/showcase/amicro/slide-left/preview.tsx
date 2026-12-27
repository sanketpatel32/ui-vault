import { SlideLeft } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="slide-left" effect={SlideLeft} />;
}

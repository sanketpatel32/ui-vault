import { ZoomIn } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="zoom-in" effect={ZoomIn} />;
}

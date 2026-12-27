import { ScaleIn } from "./effect";
import { EntranceEditor } from "@/components/entrance-editor";

export default function Preview() {
  return <EntranceEditor slug="scale-in" effect={ScaleIn} />;
}

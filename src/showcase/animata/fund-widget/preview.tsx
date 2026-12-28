import meta, { Primary } from "./fund-widget.stories";
import { AnimataStory } from "@/showcase/_shared/animata/story";

const sample = { args: { ...Primary.args, containerClassName: "text-zinc-950" } };
export default function Preview() {
  return <AnimataStory meta={meta} story={sample} />;
}

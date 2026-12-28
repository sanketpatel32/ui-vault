import meta, { Primary } from "./calorie-counter.stories";
import { AnimataStory } from "@/showcase/_shared/animata/story";

const sample = { args: { ...Primary.args, fulfilled: 2640 } };
export default function Preview() {
  return <AnimataStory meta={meta} story={sample} />;
}

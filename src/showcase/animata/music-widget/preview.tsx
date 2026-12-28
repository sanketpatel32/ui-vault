import meta, { Primary } from "./music-widget.stories";
import { AnimataStory } from "@/showcase/_shared/animata/story";

const sample = {
  args: {
    ...Primary.args,
    coverUrl: import.meta.env.BASE_URL + "demo-samples/ridgeline.svg",
    tracks: [
      { title: "Afterglow", artist: "Hillside" },
      { title: "Open Water", artist: "Juniper" },
      { title: "Golden Hour", artist: "North Shore" },
    ],
  },
};
export default function Preview() {
  return <AnimataStory meta={meta} story={sample} />;
}

import { HeroPreview } from "@/components/hero-preview";
import { HeroHeatmap } from "./hero-heatmap";

export default function Preview() {
  return (
    <HeroPreview effect="Heatmap">
      {(content, speed, image) => (
        <HeroHeatmap
          {...content}
          image={image}
          speed={speed}
          colors={["#112069", "#3730a3", "#0eaf95", "#a3fce1", "#fffbe7"]}
          innerGlow={0.75}
          outerGlow={0.8}
        />
      )}
    </HeroPreview>
  );
}

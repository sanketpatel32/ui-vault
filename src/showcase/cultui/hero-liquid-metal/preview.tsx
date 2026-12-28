import { HeroPreview } from "@/components/hero-preview";
import { HeroLiquidMetal } from "./hero-liquid-metal";

export default function Preview() {
  return (
    <HeroPreview effect="Liquid Metal">
      {(content, speed, image) => <HeroLiquidMetal {...content} image={image} speed={speed} />}
    </HeroPreview>
  );
}

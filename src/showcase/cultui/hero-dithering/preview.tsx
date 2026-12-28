import { HeroPreview } from "@/components/hero-preview";
import { HeroDithering } from "./hero-dithering";

export default function Preview() {
  return (
    <HeroPreview effect="Dithering" useLogo={false}>
      {(content, speed) => (
        <HeroDithering {...content} desktopShaderProps={{ speed }} mobileShaderProps={{ speed }} />
      )}
    </HeroPreview>
  );
}

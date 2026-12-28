export type EffectName = "NoiseTexture" | "LightRays" | "ShineBorder" | "GlyphMatrix";
type EffectValue = string | number | string[];

export function effectExample(
  name: EffectName,
  surface: string,
  props: Record<string, EffectValue>,
) {
  const attributes = Object.entries(props).map(([key, value]) => {
    const literal = JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
    return key + "={" + literal + "}";
  });
  return [
    '<div className="' + surface + '">',
    "  <" + name + " " + attributes.join(" ") + " />",
    '  <div className="relative">{/* Your content */}</div>',
    "</div>",
  ].join("\n");
}

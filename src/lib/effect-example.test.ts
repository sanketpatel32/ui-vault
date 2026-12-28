import { expect, test } from "vite-plus/test";
import { effectExample } from "./effect-example";

test("effect examples keep their framing and actual numeric and palette settings", () => {
  expect(
    effectExample("ShineBorder", "relative h-64", {
      borderWidth: 4,
      shineColor: ["#efefef", "#ffffff"],
    }),
  ).toBe(
    '<div className="relative h-64">\n  <ShineBorder borderWidth={4} shineColor={["#efefef","#ffffff"]} />\n  <div className="relative">{/* Your content */}</div>\n</div>',
  );
  const text = effectExample("GlyphMatrix", "relative", {
    glyphs: '</script> "hi" $&',
    interval: 240,
  });
  expect(text).not.toContain("</script>");
  expect(text).toContain("interval={240}");
  expect(text).toContain("\\u003c/script\\u003e");
});

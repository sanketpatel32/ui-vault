import { expect, test } from "vite-plus/test";
import { marqueeLabels, tickerCode } from "./marquee";

test("comma-separated labels and pasted lines keep their order and duplicates", () => {
  expect(marqueeLabels("  Notes,  \nOne two\r\nNotes, ")).toEqual(["Notes", "One two", "Notes"]);
  expect(marqueeLabels(",\n ")).toEqual([]);
});

test("copied TSX preserves the preview settings and quotes user labels as data", () => {
  const props = {
    labels: ['</script> "hi"', "{name}", "$&"],
    speed: 80,
    direction: "right",
    fade: false,
  } as const;
  const code = tickerCode({ ...props, labels: [...props.labels] });
  expect(code).not.toContain("</script>");
  expect(code).not.toContain('from "./index"');
  expect(code).toContain("motion-reduce:hidden");
  expect(code).toContain("play={!paused}");
  const settings = code.split("const settings: Settings = ")[1].split(";\n  return")[0];
  expect(JSON.parse(settings)).toEqual(props);
});

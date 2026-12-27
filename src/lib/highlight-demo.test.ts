import { expect, test } from "vite-plus/test";
import { highlightDemo } from "./highlight-demo";

test("highlighting keeps JSX, CSS, Unicode and blank lines intact", async () => {
  for (const [path, code] of [
    ["demo.tsx", 'export const demo = <div title="<test>">Hello 👋</div>;\n\n// using the demo\n'],
    ["styles.css", ".a {\n  color: #fff;\n}"],
  ]) {
    const rows = await highlightDemo(code, path);
    expect(rows.map((line) => line.map((token) => token.content).join("")).join("\n")).toBe(code);
    expect(new Set(rows.flatMap((line) => line.map((token) => token.color))).size).toBeGreaterThan(
      1,
    );
  }
});

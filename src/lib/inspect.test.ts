import { expect, test } from "vite-plus/test";
import { framePoint, styleChanges, styleCss, styleGroups } from "./inspect";

test("inspection maps pointer positions through fractional zoom and scrolling", () => {
  expect(
    framePoint(
      { left: -45, top: 23, width: 320, height: 200 },
      { clientWidth: 1280, clientHeight: 800 },
      15,
      53,
    ),
  ).toEqual({ x: 240, y: 120 });
  expect(
    framePoint(
      { left: 10, top: -33, width: 390, height: 844 },
      { clientWidth: 390, clientHeight: 844 },
      21,
      33,
    ),
  ).toEqual({ x: 11, y: 66 });
});

test("CSS export includes only computed style fields and omits target-specific data", () => {
  const values: Record<string, string> = {
    "font-size": "15px",
    padding: "8px 12px",
    color: "rgb(9, 9, 9)",
    "background-image": "url(private.png)",
    content: "private",
    "--custom": "private",
    "box-shadow": "URL(private)",
  };
  const css = styleCss(styleGroups({ getPropertyValue: (key) => values[key] ?? "" }));
  expect(css).toBe(
    ".sample {\n  padding: 8px 12px;\n  font-size: 15px;\n  color: rgb(9, 9, 9);\n}\n",
  );
});

test("a style comparison lists measured changes in order and reports missing properties", () => {
  function sample(title: string, size: string, values: Record<string, string>) {
    return { title, size, styles: styleGroups({ getPropertyValue: (key) => values[key] ?? "" }) };
  }
  const a = sample("Phone", "120 × 40 px", { padding: "8px", color: "red", border: "0px" });
  const b = sample("Laptop", "180 × 40 px", { padding: "8px", color: "blue", opacity: "1" });
  expect(styleChanges(a, a).rows).toEqual([]);
  const diff = styleChanges(a, b);
  expect(diff.rows.map((row) => row.name)).toEqual(["Size", "color", "border", "opacity"]);
  expect(diff.report).toContain("color: red → blue");
  expect(diff.report).toContain("border: 0px → Unavailable");
  expect(diff.report).not.toContain("padding");
});

import { expect, test } from "vite-plus/test";
import { overflow, layoutReport, describeLayout } from "./layout-report";

test("document overflow uses inner dimensions and leaves vertical scrolling distinct", () => {
  const extra = overflow({
    clientWidth: 310,
    clientHeight: 500,
    scrollWidth: 362,
    scrollHeight: 510,
  });
  expect(extra).toEqual({ x: 52, y: 10 });
  expect(
    overflow({ clientWidth: 320, clientHeight: 900, scrollWidth: 310, scrollHeight: 700 }),
  ).toEqual({ x: 0, y: 0 });
  const waiting = { label: "Phone preview", width: 320, height: 500, error: "Still loading" };
  expect(describeLayout(waiting)).toBe("Still loading");
  const text = layoutReport(
    "Menu",
    "https://example.com/playground/menu",
    { text: 150, rtl: true },
    [{ ...waiting, error: undefined, extra }],
  );
  expect(text).toContain("52 px wider");
  expect(text).toContain("10 px of vertical scrolling");
  expect(text).toContain("150% · Right to left");
  expect(text).not.toContain("Still loading");
});

import { expect, test } from "vite-plus/test";
import { qrIssue, qrSVG, qrExample } from "./qr-export";

test("QR validation considers content as well as correction strength and does not truncate", () => {
  expect(qrIssue(" \t", "M")).toMatch(/Enter/);
  expect(qrIssue("1".repeat(7090), "L")).toMatch(/fit/);
  expect(qrIssue("a".repeat(1550), "L")).toBe("");
  expect(qrIssue("a".repeat(1550), "H")).toMatch(/fit/);
  expect(qrIssue("🐙".repeat(500), "H")).toMatch(/fit/);
  expect(qrIssue("東京 · München", "Q")).toBe("");
});

test("the standalone SVG includes a white four-module border, and JSX treats the payload as text", async () => {
  const data = ' "</script> {2+2}\nnext line ';
  const snippet = qrExample(data, "M");
  expect(snippet).not.toContain("</script>");
  expect(JSON.parse(snippet.split("data={")[1].split("} robustness")[0])).toBe(data);
  expect(snippet).toContain('robustness="M"');
  const svg = await qrSVG("Test", "M");
  expect(svg).toContain('viewBox="0 0 29 29"');
  expect(svg.toLowerCase()).toContain("#ffffff");
});

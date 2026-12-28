import { expect, test } from "vite-plus/test";
import { amicroProject } from "./amicro-project";
import { loadingContent } from "./loading-export";
import { indicators } from "./loading-lab";
import { projectFiles } from "./project-archive";

const timing = { request: 1950, delay: 350, minimum: 550 };

test("every simulated loader has standalone React code without the pretend request", async () => {
  for (const item of indicators) {
    const code = loadingContent(
      item.id,
      timing,
      item.source === "amicro" ? await amicroProject(item.id, "lab") : undefined,
    );
    expect(code).toContain("useLoadingIndicator(pending, 350, 550)");
    expect(code).toContain("export default function LoadingContent");
    expect(code).not.toMatch(/1950|from ["'](?:@\/|\.)/);
    expect(code).toContain("clearTimeout(timer)");
    if (item.source === "amicro") {
      expect(code).toContain("MIT License");
      expect(code).toContain("prefers-reduced-motion");
      expect(code.match(/export default /g)).toHaveLength(1);
      expect(code).toContain("<LoadingIndicator />");
    } else if (item.source === "loadingdev") expect(code).toContain("size={48}");
    else if (item.id.startsWith("genloaders-text-")) expect(code).toContain("Loading…");
    else if (item.id.startsWith("genloaders-image-")) expect(code).toContain("size={88}");
    else expect(code).toContain("size={42}");
  }
});

test("timed projects keep the simulator separate from reusable code", async () => {
  const id = "genloaders-text-decode";
  const files = await projectFiles([id], "light", timing);
  expect(files["src/LoadingContent.tsx"]).toBe(loadingContent(id, timing));
  expect(files["src/examples/" + id + ".tsx"]).toContain("Run 1950 ms request");
  expect(files["README.md"]).toContain("pending={isFetching}");
  const amicro = await projectFiles(["amicro-bobbing-dots"], "dark", timing);
  expect(amicro["src/LoadingContent.tsx"]).toContain("indicator={BobbingDots}");
  expect(amicro["src/examples/amicro-bobbing-dots.tsx"]).toBe(files["src/examples/" + id + ".tsx"]);
  expect(amicro["package.json"]).toContain("framer-motion");
  expect(() => loadingContent("amicro-bobbing-dots", timing)).toThrow();
  const regular = await projectFiles([id], "light");
  expect(regular["src/LoadingContent.tsx"]).toBeUndefined();
  expect(regular["src/examples/" + id + ".tsx"]).toContain("export default LoadingState;");
  for (const ids of [
    [id, "loadingdev-arc"],
    ["radix-switch"],
    ["amicro-fade-up"],
    ["genloaders-image-bloom"],
  ]) {
    await expect(projectFiles(ids, "light", timing)).rejects.toThrow();
  }
  for (const request of [NaN, 0, 1.2, 5100, 125]) {
    await expect(projectFiles([id], "dark", { ...timing, request })).rejects.toThrow();
  }
});

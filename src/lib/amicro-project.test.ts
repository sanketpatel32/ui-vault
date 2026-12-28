import { expect, test } from "vite-plus/test";
import { entries } from "@/data";
import { projectFiles } from "./project-archive";

const loaders = entries.filter(
  (e) => e.source === "amicro" && e.sourceCategory === "Loading" && e.previewKey,
);

test("each Amicro loading preview exports its actual licensed component with a reduced motion fallback", async () => {
  const files = await projectFiles(
    loaders.map((e) => e.id),
    "light",
  );
  expect(loaders).toHaveLength(132);
  expect(files["README.md"]).not.toContain("src/effects/");
  for (const item of loaders) {
    const code = files["src/examples/" + item.id + ".tsx"];
    const name = code.match(/^export (?:const|function) (\w+)/m)?.[1];
    expect(name?.toLowerCase()).toBe(item.id.slice(7).replaceAll("-", ""));
    expect(code).toContain("indicator={" + name + "}");
    expect(code).toContain("prefers-reduced-motion: reduce");
    expect(code).toContain("MIT License");
    expect(code).toContain("SYED");
    expect(code).toContain('role="status"');
    expect(code).not.toContain("@/");
  }
});

test("custom settings are bounded and used only for the selected loader", async () => {
  const items = ["amicro-bobbing-dots"];
  const settings = { loaderScale: 125, label: 'Fetching </script> "abc" {name}' };
  const files = await projectFiles(items, "dark", settings);
  const code = files["src/examples/amicro-bobbing-dots.tsx"];
  expect(code).toContain("scale = 125");
  expect(code).toContain("Fetching \\u003c/script\\u003e");
  expect(code).not.toContain("</script>");
  await expect(projectFiles(items, "dark", { ...settings, loaderScale: NaN })).rejects.toThrow();
  await expect(
    projectFiles(items, "dark", { ...settings, label: "x".repeat(61) }),
  ).rejects.toThrow();
  await expect(projectFiles(items, "dark", { duration: 600, delay: 0 })).rejects.toThrow();
  await expect(projectFiles(["amicro-fade-up"], "dark", settings)).rejects.toThrow();
});

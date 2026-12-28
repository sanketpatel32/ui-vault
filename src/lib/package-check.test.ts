import { expect, test } from "vite-plus/test";
import { checkPackages, exampleStatus, missingPackages, manifestLimit } from "./package-check";
import { projectExamples } from "./project";
import { installLine, projectManifest, projectPackages } from "./project-packages";

test("the full published manifest matches every portable example including plugins", async () => {
  const check = await checkPackages(JSON.stringify(projectManifest(projectExamples)));
  expect(projectExamples.every((item) => exampleStatus(item, check) === "match")).toBe(true);
  expect(installLine(missingPackages(projectPackages(projectExamples), check))).toBe("");
});

test("match ranges, flag declarations for review and never build commands from imported content", async () => {
  const check = await checkPackages(
    "\uFEFF" +
      JSON.stringify({
        name: "private-project",
        dependencies: {
          react: "^19.0.0",
          "react-dom": "18.x",
          streamdown: "workspace:*",
          "@streamdown/math": "~1.1.0",
          "radix-ui": ">=1.2 <2",
          "@private/addon": "latest",
          "loading-dev": "file:../my-folder",
        },
        devDependencies: { tailwindcss: "^4.0.0", "react-dom": "19.x" },
        peerDependencies: { "@streamdown/code": "*" },
        optionalDependencies: { "@number-flow/react": "0.6.2" },
        scripts: { postinstall: "custom-script" },
      }),
  );
  expect(check.get("react")).toBe("match");
  expect(check.get("tailwindcss")).toBe("match");
  expect(check.get("react-dom")).toBe("review");
  expect(check.get("@streamdown/math")).toBe("match");
  expect(check.get("@streamdown/code")).toBe("review");
  expect(check.get("loading-dev")).toBe("review");
  expect(check.get("@number-flow/react")).toBe("review");
  expect(check.get("katex")).toBe("missing");
  expect(JSON.stringify([...check])).not.toMatch(/workspace|private|folder|custom-script/);
  const ids = ["streamdown-code", "streamdown-math", "radix-tabs"];
  const items = ids.map((id) => projectExamples.find((item) => item.id === id)!);
  expect(items.map((item) => exampleStatus(item, check))).toEqual(["review", "missing", "match"]);
  expect(installLine(missingPackages(projectPackages(items), check))).toBe(
    "npm install katex@0.19.4",
  );
  expect(installLine(missingPackages(projectPackages(items, true), check))).toBe(
    "npm install katex@0.19.4 react-resizable-panels@4.12.3",
  );
});

test("invalid files do not expose private text or pass as a project", async () => {
  for (const value of [
    "",
    "null",
    "bad file with private text",
    "[]",
    '{"dependencies":[]}',
    '{"lockfileVersion":3,"dependencies":{}}',
    '{"scripts":{}}',
    "x".repeat(manifestLimit + 1),
  ]) {
    await expect(checkPackages(value)).rejects.toThrow(/JSON|package|dependency/);
  }
  expect((await checkPackages('{"dependencies":{}}')).get("react")).toBe("missing");
});

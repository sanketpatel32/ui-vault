import { expect, test } from "vite-plus/test";
import { phoneTargets } from "./phone-link";

test("phone links preserve paths and settings and only offer another host for local previews", () => {
  const path = "builder?pick=radix-tabs%2Cradix-switch&split=row-45";
  for (const root of [
    "http://127.0.0.1:5200/ui-vault/",
    "http://localhost:5000/",
    "http://[::1]:5173/",
  ]) {
    expect(phoneTargets(path, new URL(root))).toEqual({
      original: root + path,
      published: "https://sanketpatel32.github.io/ui-vault/" + path,
    });
  }
  const base = new URL("https://example.org/kit/");
  expect(phoneTargets("playground/radix-tabs?theme=dark&accent=%23abcdef#demo", base)).toEqual({
    original: base.href + "playground/radix-tabs?theme=dark&accent=%23abcdef#demo",
  });
  expect(() => phoneTargets("https://elsewhere.example/", base)).toThrow();
  expect(() => phoneTargets("/other", base)).toThrow();
});

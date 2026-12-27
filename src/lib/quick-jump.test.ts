import { expect, test } from "vite-plus/test";
import { jumpResults } from "./quick-jump";

const projects = [{ name: "Design system", id: "mine", notes: "Personal note", ids: [] }];
const pins = [{ name: "Buttons to try", query: "cat=buttons&live=1" }];
const search = (query: string, playground = false) =>
  jumpResults(query, playground, ["retired", "shadcn-calendar"], projects, pins);

test("quick jump ranks exact controls, libraries and local destinations", () => {
  expect(search("shortlist")[0].path).toBe("/shortlist");
  expect(search("calendar")[0].kind).toBe("Component");
  expect(search("magicui")[0].path).toBe("/source/magicui");
  expect(search("design system")[0].path).toBe("/collections/mine");
  expect(search("buttons to try")[0].path).toBe("/browse?cat=buttons&live=1");
  expect(search("product launch")[0].path).toBe("/kits/product-launch");
  expect(search("micro-interactions")[0].path).toBe("/c/micro-interactions");
  expect(search("")).toEqual(
    expect.arrayContaining([expect.objectContaining({ path: "/favorites" })]),
  );
  expect(search("")[0].entry?.id).toBe("shadcn-calendar");
  expect(search("personal note").some((item) => item.path === "/collections/mine")).toBe(false);
});
test("the playground only suggests real demos and handles outdated recents", () => {
  expect(search("", true)[0].entry?.id).toBe("shadcn-calendar");
  expect(search("button", true).every((r) => r.entry?.previewKey)).toBe(true);
  expect(search("design system", true).every((r) => r.entry?.previewKey)).toBe(true);
  expect(search("zzxqyy999991111")).toEqual([]);
});

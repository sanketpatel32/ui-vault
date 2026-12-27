import { expect, test } from "vite-plus/test";
import { kits } from "@/data/kits";
import { entryById } from "./registry";
import { kitParams, readKit } from "./kit-builder";

const kit = kits.find((k) => k.slug === "checkout")!;

test("all kits round-trip a default, empty, partial and customized selection in kit order", () => {
  for (const kit of kits) {
    const { items } = readKit(kit, new URLSearchParams());
    expect(kitParams(kit, items, items).size).toBe(0);
    expect(readKit(kit, kitParams(kit, items, [])).selected).toEqual([]);
    const custom = [entryById.get("shadcn-button")!, ...items.slice(1)];
    const params = kitParams(kit, custom, [custom[2], custom[0]]);
    expect(readKit(kit, params)).toEqual({
      items: custom,
      selected: [custom[0], custom[2]],
      invalid: false,
    });
    expect(readKit(kit, kitParams(kit, custom, custom.slice(1))).items).toEqual(custom);
    const restore = kitParams(kit, items, [...custom.slice(0, -1), items[0]]);
    expect(readKit(kit, restore).selected).toEqual(items.slice(0, -1));
  }
});

test("invalid, repeated and non-live replacements never become selected", () => {
  const [first, second] = kit.picks;
  const params = new URLSearchParams("pick=missing,shadcn-button,shadcn-button");
  for (const swap of [
    first[0] + ":shadcn-button",
    second[0] + ":shadcn-button",
    first[0] + ":shadcn-input",
    second[0] + ":arcui-button",
    second[0] + ":" + first[0],
    "missing:shadcn-input",
  ])
    params.append("swap", swap);
  const { items, selected, invalid } = readKit(kit, params);
  expect(invalid).toBe(true);
  expect(selected.map((e) => e.id)).toEqual(["shadcn-button"]);
  expect(items[1].id).toBe(second[0]);
  expect(new Set(items).size).toBe(items.length);
});

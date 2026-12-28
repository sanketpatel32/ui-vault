import { expect, test } from "vite-plus/test";
import {
  viewportSettings,
  viewportQuery,
  fitScale,
  toggleScreen,
  defaultScreens,
} from "./viewport";
test("playground links preserve exact viewport and styling when opened in another theme", () => {
  const values = viewportSettings(
    new URLSearchParams("w=845&h=411&theme=dark&accent=coral&surface=dots&zoom=100"),
    "light",
  );
  expect(values).toEqual({
    width: 845,
    height: 411,
    theme: "dark",
    accent: "coral",
    dots: true,
    split: false,
    screens: [],
    rtl: false,
    text: 100,
    fit: false,
  });
  expect(viewportSettings(new URLSearchParams(viewportQuery(values)), "light")).toEqual(values);
  expect(fitScale(values, { width: 320, height: 500 })).toBe(1);
});
test("invalid URL values fall back to known dimensions and styles", () => {
  const safe = viewportSettings(
    new URLSearchParams("w=-4&h=1e10&accent=constructor&theme=unknown&surface=test"),
    "dark",
  );
  expect(safe).toEqual(viewportSettings(new URLSearchParams(), "dark"));
  expect(fitScale(safe, { width: 640, height: 900 })).toBe(0.5);
  expect(fitScale(safe, { width: 1440, height: 200 })).toBe(0.25);
  expect(fitScale(safe, { width: 3000, height: 2200 })).toBe(1);
});

test("custom text travels with the accent, never without it", () => {
  const read = (params: string) => viewportSettings(new URLSearchParams(params), "light");
  const custom = read("accent=57fffe&ink=092757&compare=devices");
  expect(custom.ink).toBe("#092757");
  expect(read(viewportQuery(custom))).toEqual(custom);
  expect(read("accent=blue&ink=bad-color").ink).toBeUndefined();
  expect(read("ink=123").ink).toBeUndefined();
  expect(read("accent=nope&ink=fff").ink).toBeUndefined();
  expect(viewportQuery({ ...custom, accent: "default" })).not.toContain("ink");
});

test("paired links retain styling and leave reusable setups and other comparison modes independent", () => {
  const pair = viewportSettings(
    new URLSearchParams("w=560&h=600&with=radix-switch&dir=rtl&theme=light"),
    "dark",
  );
  const query = new URLSearchParams(viewportQuery(pair, "radix-switch"));
  expect(query.get("with")).toBe("radix-switch");
  expect(viewportSettings(query, "dark")).toEqual(pair);
  expect(viewportQuery(pair)).not.toContain("with=");
  expect(viewportQuery({ ...pair, split: true }, "radix-switch")).not.toContain("with=");
  expect(viewportQuery({ ...pair, screens: defaultScreens }, "radix-switch")).not.toContain(
    "with=",
  );
});

test("only the explicit theme comparison setting opens a second frame and survives sharing", () => {
  const settings = viewportSettings(
    new URLSearchParams("compare=themes&theme=dark&w=390&h=844"),
    "light",
  );
  expect(settings.split).toBe(true);
  expect(viewportSettings(new URLSearchParams(viewportQuery(settings)), "light")).toEqual(settings);
  expect(viewportSettings(new URLSearchParams("compare=1"), "dark").split).toBe(false);
  expect(viewportQuery({ ...settings, split: false })).not.toContain("compare");
});

test("custom accents are normalized, encoded and validated before use", () => {
  const custom = viewportSettings(new URLSearchParams("accent=%23fC0&compare=themes"), "dark");
  expect(custom.accent).toBe("#ffcc00");
  expect(viewportSettings(new URLSearchParams(viewportQuery(custom)), "light")).toEqual(custom);
  for (const bad of [
    "#abcd",
    "currentColor",
    "url(test)",
    "transparent",
    "__proto__",
    "bad-input",
  ]) {
    expect(viewportSettings(new URLSearchParams({ accent: bad }), "dark").accent).toBe("default");
  }
});

test("device links preserve two or three unique screen sizes and the original single viewport", () => {
  const state = viewportSettings(
    new URLSearchParams("compare=devices&screens=desktop,phone,phone,unknown&w=720&h=640"),
    "dark",
  );
  expect(state.screens).toEqual(["Phone", "Desktop"]);
  expect(state.split).toBe(false);
  expect(viewportSettings(new URLSearchParams(viewportQuery(state)), "light")).toEqual(state);
  expect(toggleScreen(state.screens, "Desktop")).toEqual(state.screens);
  expect(toggleScreen(state.screens, "Tablet")).toEqual(["Phone", "Tablet", "Desktop"]);
  expect(toggleScreen(defaultScreens, "Desktop")).toEqual(defaultScreens);
  for (const screens of ["", "phone", "tablet,phone,desktop,laptop", "unknown,unknown"]) {
    expect(
      viewportSettings(new URLSearchParams({ compare: "devices", screens }), "dark").screens,
    ).toEqual(defaultScreens);
  }
  expect(
    viewportSettings(new URLSearchParams("compare=themes&screens=phone,laptop"), "dark").screens,
  ).toEqual([]);
});

test("layout preferences round-trip, reject unsupported values and leave normal links compact", () => {
  const state = viewportSettings(new URLSearchParams("compare=devices&text=150&dir=rtl"), "light");
  expect(state).toMatchObject({ text: 150, rtl: true });
  expect(viewportSettings(new URLSearchParams(viewportQuery(state)), "dark")).toEqual(state);
  const safe = viewportSettings(new URLSearchParams("text=987&dir=auto"), "dark");
  expect(safe).toMatchObject({ text: 100, rtl: false });
  expect(viewportQuery(safe)).not.toMatch(/text=|dir=/);
});

test("custom canvases survive paired, theme and device links without accepting arbitrary CSS", () => {
  const read = (surface: string) => viewportSettings(new URLSearchParams({ surface }), "light");
  for (const surface of [
    "solid.223355",
    "linear.115.45.ffffff.153859.27aa85.fab555",
    "radial.0.70.111111.bbeeff.ffffff",
  ]) {
    const view = read(surface);
    expect(view.backdrop).toBeDefined();
    expect(view.dots).toBe(false);
    for (const mode of [{}, { split: true }, { screens: defaultScreens }]) {
      const q = viewportQuery({ ...view, ...mode }, "shadcn-button");
      expect(new URLSearchParams(q).get("surface")).toBe(surface);
      expect(viewportSettings(new URLSearchParams(q), "dark")).toEqual({ ...view, ...mode });
    }
  }
  for (const bad of [
    "url(test)",
    "linear.459.45.ffffff.153859.27aa85",
    "solid.#123;url(test)",
    "linear-gradient(red,black)",
    "solid.var(--bg)",
  ]) {
    expect(viewportQuery(read(bad))).not.toContain("surface");
  }
});

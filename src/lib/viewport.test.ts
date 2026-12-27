import { expect, test } from "vite-plus/test";
import { viewportSettings, viewportQuery, fitScale } from "./viewport";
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

import { expect, test } from "vite-plus/test";
import { comparisonSlot } from "./image-transfer";

test("single screenshot transfers fill Before first and can be directed to either picker", () => {
  expect(comparisonSlot(undefined, false)).toBe("before");
  expect(comparisonSlot(undefined, true)).toBe("after");
  expect(comparisonSlot("Before", true)).toBe("before");
  expect(comparisonSlot("After", false)).toBe("after");
});

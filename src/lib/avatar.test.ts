import { expect, test } from "vite-plus/test";
import { avatarCode, avatarInitials } from "./avatar";

test("initials keep full graphemes and respect multi-part names", () => {
  expect(avatarInitials("  Rina   Lee Chang ")).toBe("RC");
  expect(avatarInitials("Sasha")).toBe("S");
  expect(avatarInitials("e\u0301va Noor")).toBe("E\u0301N");
  expect(avatarInitials("👩🏽‍💻 Demo")).toBe("👩🏽‍💻D");
  expect(avatarInitials("   ")).toBe("?");
});

test("avatar JSX uses a replaceable image URL and quotes user names", () => {
  const code = avatarCode('Jo "Lee" </script>', 1);
  expect(code).not.toContain("</script>");
  expect(code).toContain('src="/avatar.png"');
  expect(code).toContain("size-12 rounded-xl");
  expect(code).toContain("\\u003c/script\\u003e");
});

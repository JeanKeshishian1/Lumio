import { describe, expect, it } from "vitest";

import { pushState } from "./state";

const base = {
  hasPush: true,
  standalone: false,
  userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/130",
  maxTouchPoints: 5,
  permission: "default" as const,
  subscribed: false,
};
const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";

describe("pushState", () => {
  it("asks iPhone users to install first", () => {
    expect(pushState({ ...base, userAgent: iphone, hasPush: false })).toBe(
      "install-first",
    );
    expect(pushState({ ...base, userAgent: iphone, standalone: true })).toBe(
      "off",
    );
  });

  it("follows permission and subscription", () => {
    expect(pushState(base)).toBe("off");
    expect(pushState({ ...base, permission: "denied" })).toBe("blocked");
    expect(
      pushState({ ...base, permission: "granted", subscribed: true }),
    ).toBe("on");
    expect(pushState({ ...base, hasPush: false })).toBe("unsupported");
  });
});

import { describe, expect, it } from "vitest";

import { installOption, type InstallContext } from "./install";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const IPAD_AS_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

const base: InstallContext = {
  standalone: false,
  canPrompt: false,
  userAgent: ANDROID,
  maxTouchPoints: 5,
};

describe("installOption", () => {
  it("says installed when already running as the app", () => {
    expect(installOption({ ...base, standalone: true, canPrompt: true })).toBe(
      "installed",
    );
    expect(
      installOption({ ...base, standalone: true, userAgent: IPHONE }),
    ).toBe("installed");
  });

  it("uses the browser's own dialog when it offers one", () => {
    expect(installOption({ ...base, canPrompt: true })).toBe("prompt");
  });

  it("explains Add to Home Screen on iPhone and iPad", () => {
    expect(installOption({ ...base, userAgent: IPHONE })).toBe("ios");
    expect(installOption({ ...base, userAgent: IPAD_AS_MAC })).toBe("ios");
  });

  it("stays quiet on a real Mac and on browsers with no install dialog", () => {
    expect(
      installOption({ ...base, userAgent: IPAD_AS_MAC, maxTouchPoints: 0 }),
    ).toBe("unavailable");
    expect(installOption(base)).toBe("unavailable");
  });
});

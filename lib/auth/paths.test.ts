import { describe, expect, it } from "vitest";

import { isPublicPath, safeNextPath } from "./paths";

describe("isPublicPath", () => {
  it.each([
    "/sign-in",
    "/sign-in/",
    "/auth/confirm",
    "/auth/anything",
    "/offline",
  ])("lets %s through without a session", (path) =>
    expect(isPublicPath(path)).toBe(true),
  );

  it.each(["/", "/learn", "/sign-inx", "/auth", "/me/sign-in", "/offlinex"])(
    "protects %s",
    (path) => expect(isPublicPath(path)).toBe(false),
  );
});

describe("safeNextPath", () => {
  it("keeps same-site paths with their query", () => {
    expect(safeNextPath("/learn/bio?tab=2")).toBe("/learn/bio?tab=2");
  });

  it.each([
    [null],
    [undefined],
    [""],
    ["https://evil.example"],
    ["//evil.example"],
    ["/\\evil.example"],
    ["learn"],
  ])("falls back to home for %s", (next) => {
    expect(safeNextPath(next)).toBe("/");
  });

  it("never loops back into the sign-in flow", () => {
    expect(safeNextPath("/sign-in?next=/learn")).toBe("/");
    expect(safeNextPath("/auth/confirm")).toBe("/");
  });
});

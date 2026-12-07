import { describe, expect, it } from "vitest";

import { TABS, activeTab, isTabScreen } from "./tabs";

describe("TABS", () => {
  it("lists the five screens in tab bar order", () => {
    expect(TABS.map((tab) => tab.label)).toEqual([
      "Today",
      "Learn",
      "Review",
      "Progress",
      "Me",
    ]);
  });
});

describe("activeTab", () => {
  it.each([
    ["/", "Today"],
    ["/learn", "Learn"],
    ["/learn/", "Learn"],
    ["/learn/chem/general", "Learn"],
    ["/review", "Review"],
    ["/progress", "Progress"],
    ["/me", "Me"],
    ["/me/appearance", "Me"],
  ])("puts %s under %s", (path, label) => {
    expect(activeTab(path)?.label).toBe(label);
  });

  it.each(["/sign-in", "/learner", "/mealtime", "/quick/abc"])(
    "leaves %s outside the tabs",
    (path) => expect(activeTab(path)).toBeNull(),
  );
});

describe("isTabScreen", () => {
  it.each([
    ["/", true],
    ["/learn", true],
    ["/learn/", true],
    ["/me", true],
    ["/learn/bio", false],
    ["/me/focus", false],
    ["/quick/abc", false],
  ])("%s is a tab screen: %s", (path, expected) => {
    expect(isTabScreen(path)).toBe(expected);
  });
});

import { describe, expect, it } from "vitest";

import { getSupabaseConfig } from "./config";

describe("getSupabaseConfig", () => {
  it("reads the URL and publishable key", () => {
    expect(
      getSupabaseConfig({
        SUPABASE_URL: " https://abc.supabase.co ",
        SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
      }),
    ).toEqual({
      url: "https://abc.supabase.co",
      publishableKey: "sb_publishable_x",
    });
  });

  it("is null until both values are set", () => {
    expect(getSupabaseConfig({})).toBeNull();
    expect(
      getSupabaseConfig({ SUPABASE_URL: "https://abc.supabase.co" }),
    ).toBeNull();
    expect(
      getSupabaseConfig({ SUPABASE_URL: " ", SUPABASE_PUBLISHABLE_KEY: "k" }),
    ).toBeNull();
  });
});

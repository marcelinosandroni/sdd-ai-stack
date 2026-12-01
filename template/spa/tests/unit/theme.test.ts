import { describe, expect, it } from "vitest";

import {
  applyTheme,
  DEFAULT_THEME,
  isThemeId,
  nextThemeId,
  normalizeThemeId,
  THEME_ATTRIBUTE,
  THEME_IDS,
  THEME_STORAGE_KEY,
} from "@/shared/lib/theme";

describe("theme ids", () => {
  it("ships at least two themes, or there is nothing to switch", () => {
    expect(THEME_IDS.length).toBeGreaterThanOrEqual(2);
  });

  it("has a default that is one of the declared themes", () => {
    expect(THEME_IDS).toContain(DEFAULT_THEME);
  });

  it("uses unique, url-safe identifiers", () => {
    for (const id of THEME_IDS) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
    }
    expect(new Set(THEME_IDS).size).toBe(THEME_IDS.length);
  });
});

describe("normalizeThemeId", () => {
  it("falls back to the default for anything unrecognised", () => {
    for (const value of ["not-a-theme", "", null, undefined, 42, { id: "carbon" }]) {
      expect(normalizeThemeId(value)).toBe(DEFAULT_THEME);
    }
  });

  it("keeps a valid id", () => {
    for (const id of THEME_IDS) {
      expect(normalizeThemeId(id)).toBe(id);
    }
  });
});

describe("isThemeId", () => {
  it("accepts a declared id and rejects everything else", () => {
    expect(isThemeId(THEME_IDS[0])).toBe(true);
    expect(isThemeId("carbonx")).toBe(false);
    expect(isThemeId(null)).toBe(false);
  });
});

describe("nextThemeId", () => {
  it("cycles through the declared themes and wraps", () => {
    expect(nextThemeId(THEME_IDS[0])).toBe(THEME_IDS[1]);
    expect(nextThemeId(THEME_IDS[THEME_IDS.length - 1])).toBe(THEME_IDS[0]);
  });

  it("starts from the default for an unknown value", () => {
    expect(nextThemeId("garbage")).toBe(
      THEME_IDS[(THEME_IDS.indexOf(DEFAULT_THEME) + 1) % THEME_IDS.length],
    );
  });
});

describe("applyTheme", () => {
  it("sets the attribute the CSS selects on, and normalises first", () => {
    const calls: Record<string, string> = {};
    const root = {
      setAttribute: (name: string, value: string) => {
        calls[name] = value;
      },
    };

    const applied = applyTheme(root, THEME_IDS[1]);

    expect(applied).toBe(THEME_IDS[1]);
    expect(calls[THEME_ATTRIBUTE]).toBe(THEME_IDS[1]);

    applyTheme(root, "nonsense");
    expect(calls[THEME_ATTRIBUTE]).toBe(DEFAULT_THEME);
  });
});

describe("the storage key", () => {
  it("is namespaced and versioned, so a future change can migrate", () => {
    expect(THEME_STORAGE_KEY).toMatch(/^sdd:theme:v\d+$/);
  });
});

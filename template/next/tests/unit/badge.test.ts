import { describe, expect, it } from "vitest";

import { badgeVariants } from "@/shared/ui";

/**
 * The variants are asserted as strings, not renders: what matters is that each
 * variant maps to the design system's own tokens (never a literal), because a
 * literal here is a second design system wearing the same name.
 */
describe("badgeVariants", () => {
  it("defaults to the quiet variant", () => {
    const classes = badgeVariants();
    expect(classes).toContain("border-border-subtle");
    expect(classes).toContain("text-text-secondary");
  });

  it("reserves the accent for the accent variant", () => {
    expect(badgeVariants({ variant: "accent" })).toContain("bg-primary-container");
    expect(badgeVariants()).not.toContain("bg-primary-container");
  });

  it("carries the mono, tracked-out instrumentation typography", () => {
    const classes = badgeVariants();
    expect(classes).toContain("font-mono");
    expect(classes).toContain("uppercase");
  });

  it("declares no literal colour — every colour is a token", () => {
    for (const variant of [undefined, "quiet", "outline", "accent", "live"] as const) {
      const classes = badgeVariants({ variant });
      expect(classes).not.toMatch(/#[0-9a-fA-F]{3,6}/);
      expect(classes).not.toMatch(/\b(red|blue|green|black|white)\b/);
    }
  });
});

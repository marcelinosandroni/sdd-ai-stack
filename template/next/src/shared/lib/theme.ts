/**
 * The theme contract: ids, storage, and the fail-safe resolver.
 *
 * Two palettes ship in `src/app/theme.css` (`themes/carbon/tokens.css`
 * upstream) as `[data-theme]` blocks. Switching is one attribute on
 * `<html>`; every utility compiles to a `var(--color-*)`, so nothing else
 * changes.
 *
 * The resolver is deliberately paranoid: an unknown, missing or hand-edited
 * value resolves to the default rather than to nothing, because an invisible
 * page is a much worse outcome than a theme the reader did not choose.
 */

export const THEME_IDS = ["carbon", "phosphor"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "carbon";
export const THEME_ATTRIBUTE = "data-theme";
export const THEME_STORAGE_KEY = "sdd:theme:v1";

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && (THEME_IDS as readonly string[]).includes(value);
}

/** Anything unrecognised becomes the default. Never throws, never null. */
export function normalizeThemeId(value: unknown): ThemeId {
  return isThemeId(value) ? value : DEFAULT_THEME;
}

/** The next theme in the cycle, wrapping at the end. */
export function nextThemeId(current: unknown): ThemeId {
  const id = normalizeThemeId(current);
  const index = THEME_IDS.indexOf(id);
  // `?? id` is for the type checker (the modulo always lands in range) — and
  // it is the honest behaviour anyway: with one theme declared, "next" is self.
  return THEME_IDS[(index + 1) % THEME_IDS.length] ?? id;
}

/**
 * Apply a theme to the document. Pure enough to unit-test with a stub: it
 * only touches the attribute the CSS selects on.
 */
export function applyTheme(
  root: { setAttribute(name: string, value: string): void },
  id: unknown,
): ThemeId {
  const safe = normalizeThemeId(id);
  root.setAttribute(THEME_ATTRIBUTE, safe);
  return safe;
}

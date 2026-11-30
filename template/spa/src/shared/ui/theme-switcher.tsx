"use client";

import { useCallback, useEffect, useState } from "react";

import {
  applyTheme,
  nextThemeId,
  normalizeThemeId,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
} from "@/shared/lib/theme";

/**
 * The theme control.
 *
 * One button, cycling the declared themes — a dropdown for two options is a
 * click more for the same outcome. The current theme is read from the DOCUMENT
 * (where the inline boot script left it), not from React state, because the
 * boot script runs before hydration: state starting at the default would
 * disagree with the screen on the first render and show the wrong label.
 *
 * Every theme of the design system remains reachable: the accent colour is a
 * signal, and a palette nobody can choose is a palette nobody sees.
 */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<string | undefined>(undefined);

  useEffect(() => {
    setTheme(normalizeThemeId(document.documentElement.getAttribute(THEME_ATTRIBUTE)));
  }, []);

  const cycle = useCallback(() => {
    const next = nextThemeId(theme);
    const applied = applyTheme(document.documentElement, next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, applied);
    } catch {
      // Private mode or a blocked context: the theme applies for this visit
      // and the next one starts at the default. Storage is a preference, not
      // a requirement.
    }
    setTheme(applied);
  }, [theme]);

  if (theme === undefined) {
    // Before the effect runs there is no truthful label; rendering the default
    // would claim Carbon while the screen may already be Phosphor.
    return <div className="tap-target" aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      onClick={cycle}
      className="label-mono tap-target px-2 text-text-secondary transition-colors hover:text-primary"
      aria-label={`Switch theme (current: ${theme})`}
      title={`Theme: ${theme}`}
    >
      [{theme.toUpperCase()}]
    </button>
  );
}

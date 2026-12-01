import type { MetadataRoute } from "next";

/**
 * The web app manifest.
 *
 * Colours are literals here, not tokens — the one place that is correct. A
 * manifest is JSON fetched by the operating system, which evaluates no CSS, so
 * `var(--color-surface-base)` would arrive as the literal string. The values
 * mirror `src/app/theme.css` (`themes/carbon/tokens.css` upstream) on purpose:
 * `theme_color` and `background_color` are what the OS paints around the app
 * before any CSS loads, so a divergence is a splash screen that lies about the
 * app behind it.
 */
const SURFACE_BASE = "#0a0d12";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "[APP NAME]",
    short_name: "[APP]",
    description: "[ONE-LINE DESCRIPTION]",
    start_url: "/",
    display: "standalone",
    background_color: SURFACE_BASE,
    theme_color: SURFACE_BASE,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}

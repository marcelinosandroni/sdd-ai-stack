import { ImageResponse } from "next/og";

/**
 * The Open Graph card — the image every chat app and social network shows when
 * somebody shares a link to the app.
 *
 * Colours are literals, not tokens, for the same reason as `manifest.ts`:
 * Satori renders the PNG on the server and evaluates no CSS file. The values
 * mirror `src/app/theme.css` (`themes/carbon/tokens.css` upstream) so the card
 * is the product, not an adjacent brand.
 *
 * No `fonts` array: the card renders with Satori's built-in families
 * (sans-serif / monospace), which keeps the template binary-free. An app that
 * wants its real typeface on the card loads the font file and passes it here.
 */
export const alt = "[APP NAME] — [ONE-LINE DESCRIPTION]";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SURFACE_BASE = "#0a0d12";
const PRIMARY = "#baf336";
const TEXT_PRIMARY = "#f4f1ea";
const TEXT_SECONDARY = "#94a3b8";
const BORDER_SUBTLE = "#1e2633";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        height: "100%",
        width: "100%",
        padding: 80,
        backgroundColor: SURFACE_BASE,
        backgroundImage: `radial-gradient(circle at 80% 12%, rgba(186, 243, 54, 0.10), transparent 55%)`,
        border: `1px solid ${BORDER_SUBTLE}`,
        fontFamily: "sans-serif",
      }}
    >
      {/* The eyebrow: mono, tracked out, the design system's instrumentation
            voice. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          color: PRIMARY,
          fontSize: 26,
          letterSpacing: 8,
          fontFamily: "monospace",
          textTransform: "uppercase",
        }}
      >
        <div
          style={{ display: "flex", width: 12, height: 12, backgroundColor: PRIMARY }}
        />
        [PRODUCT]
      </div>

      <div
        style={{
          display: "flex",
          color: TEXT_PRIMARY,
          fontSize: 82,
          fontWeight: 800,
          letterSpacing: -3,
          lineHeight: 1.05,
          marginTop: 28,
        }}
      >
        [APP NAME]
      </div>

      <div
        style={{
          display: "flex",
          color: TEXT_SECONDARY,
          fontSize: 34,
          lineHeight: 1.3,
          marginTop: 22,
        }}
      >
        [ONE-LINE DESCRIPTION]
      </div>

      {/* The terminal glyph, bottom-right: the card is signed the way the app
            is. */}
      <div
        style={{
          display: "flex",
          position: "absolute",
          right: 64,
          bottom: 56,
          color: PRIMARY,
          fontSize: 44,
          fontFamily: "monospace",
        }}
      >
        {">_"}
      </div>
    </div>,
    { ...size },
  );
}

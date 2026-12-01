import type { Metadata } from "next";
import { JetBrains_Mono, Manrope, Playfair_Display } from "next/font/google";
// Validated at boot: a bad DATABASE_URL or a short AUTH_SECRET fails the build
// instead of the first request. See SDD/stacks/next.md §7.
import { env } from "@/shared/server/env";
import { MatrixTerminal } from "@/shared/ui/terminal/matrix-terminal";
import "./globals.css";
import "@/shared/ui/terminal/matrix-terminal.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "[APP NAME]", template: "%s | [APP NAME]" },
  description: "[ONE-LINE DESCRIPTION]",
  // The origin the app is deployed at. Without it every canonical URL and every
  // OG image has no absolute origin to build on — and `undefined` is the honest
  // default: no canonical claims less than a wrong canonical. The scaffold
  // used to ship `new URL("https://example.com")`, which made example.com the
  // canonical origin of every page of every app generated. Set
  // NEXT_PUBLIC_SITE_URL (validated in src/shared/server/env.ts) when the app
  // has a home.
  metadataBase: env.NEXT_PUBLIC_SITE_URL ? new URL(env.NEXT_PUBLIC_SITE_URL) : undefined,
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The opener reads `lang` from here, so the message arrives in the language the
    // page is already in. Change one and both change together — which is the whole
    // point of not hardcoding a locale inside the component.
    <html lang="pt-BR" data-scroll-behavior="smooth">
      {/*
        The theme boot script — BEFORE the first paint, and that timing is the
        entire point. Without it, a visitor whose stored theme is Phosphor
        receives Carbon HTML and watches it flip: the exact flash of wrong
        palette that a theme picker exists to avoid.

        The storage key is a literal, not an import: this string runs before
        any bundle exists. `src/shared/lib/theme.ts` owns the typed contract,
        and the unit there pins the key's shape so the two cannot drift.
      */}
      <head>
        {/* The theme boot, before the first paint: without it a stored
            Phosphor preference flashes Carbon on every load. A plain script
            tag, not dangerouslySetInnerHTML — see public/theme-init.js. */}
        <script src="/theme-init.js" />
      </head>
      <body
        className={`${manrope.variable} ${jetbrainsMono.variable} ${playfair.variable} antialiased`}
      >
        {children}

        {/*
          The design system's opener.

          No `onSend` here on purpose: this is a Server Component, and a plain
          function prop cannot cross the server/client boundary. `onSend` is optional,
          so the terminal runs without it and simply goes nowhere.

          To wire it for real, pass a Server Action:

              async function send(message: string) { "use server"; … }
              <MatrixTerminal onSend={send} />

          The component does not change. That is the test of an integration point.
        */}
        <MatrixTerminal />
      </body>
    </html>
  );
}

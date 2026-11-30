import { Section } from "@/components/section";
import { SITE } from "@/content";

/**
 * WHAT GETS GENERATED — the section the landing page was missing.
 *
 * Every other section argues for SDD in the abstract. This one shows the
 * artefact: what `npx create-sdd-ai-stack my-app` actually puts on disk on
 * day zero. A visitor deciding whether to try the kit is asking "what will I
 * have when it finishes", and until now the page answered with tooling lists.
 *
 * The badges are LIVE — img.shields reads npm and GitHub at render time — so
 * nothing here can go stale the way a typed-in number does. That is the same
 * law check-facts enforces on this repository's own documents: a number in
 * prose is a number waiting to be wrong.
 */

const SHIELDS = [
  {
    href: "https://www.npmjs.com/package/create-sdd-ai-stack",
    src: "https://img.shields.io/npm/v/create-sdd-ai-stack.svg",
    alt: "npm version",
  },
  {
    href: "https://www.npmjs.com/package/create-sdd-ai-stack",
    src: "https://img.shields.io/npm/dm/create-sdd-ai-stack.svg",
    alt: "npm downloads per month",
  },
  {
    href: "https://github.com/marcelinosandroni/sdd-ai-stack/stargazers",
    src: "https://img.shields.io/github/stars/marcelinosandroni/sdd-ai-stack.svg",
    alt: "GitHub stars",
  },
  {
    href: "https://github.com/marcelinosandroni/sdd-ai-stack/blob/main/LICENSE",
    src: "https://img.shields.io/npm/l/create-sdd-ai-stack.svg",
    alt: "MIT license",
  },
] as const;

const DELIVERABLES = [
  {
    title: "Two complete apps",
    body: "Next.js 16 App Router and a Vite + React 19 SPA — same design system, same gates. Both build, lint, test and pass E2E from the first command.",
  },
  {
    title: "The design system, applied",
    body: "Matrix tokens as a portable file: carbon and phosphor palettes, a theme switcher that restores before the first paint, and the 44px tap-target law with a test.",
  },
  {
    title: "An identity, not a globe",
    body: "favicon, apple-touch-icon, PWA icons, a web manifest and an Open Graph card — the things a generated app usually only gets after the first share.",
  },
  {
    title: "A responsive law with teeth",
    body: "The design contract ships as a spec: 390/768/1440, no horizontal scroll, no target under 44px, no body text below 13px. It fails the build, not the review.",
  },
  {
    title: "Slices that generate clean",
    body: "create-feature emits a compiling, tested vertical slice in Biome's own form — the first command an agent runs cannot leave a red gate behind.",
  },
  {
    title: "The signature, opt-in",
    body: "The boot rain and the terminal teaser ship one import away, and no template mounts them. The costume is your decision, not the kit's.",
  },
] as const;

export function Generated() {
  return (
    <Section
      id="generated"
      eyebrow="WHAT LANDS ON DISK"
      title="One command, a project that already looks like a product."
      lead="Not a skeleton: two working templates, the design system applied, the gates wired, and the first commit made by your own git identity."
    >
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {SHIELDS.map((badge) => (
          <a key={badge.src} href={badge.href} target="_blank" rel="noreferrer noopener">
            <img src={badge.src} alt={badge.alt} height="20" />
          </a>
        ))}
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DELIVERABLES.map((item) => (
          <div key={item.title} className="card p-5">
            <h3 className="text-headline-sm">{item.title}</h3>
            <p className="mt-2 text-body-sm text-text-secondary">{item.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <a href={SITE.npm} target="_blank" rel="noreferrer noopener" className="button button-quiet">
          See it on npm
        </a>
      </div>
    </Section>
  );
}
import { ThemeSwitcher } from "@/shared/ui/theme-switcher";

/**
 * The site header.
 *
 * `components/` is app chrome — it names the product and the routes, which only
 * this app knows; `shared/` is the design system, which must stay domain-free.
 * SDD/ARCHITECTURE.md §2.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-surface-raised/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-6">
        <a
          href="/"
          className="tap-target flex items-center gap-2 font-mono text-sm font-semibold text-text-primary"
        >
          <span className="text-primary" aria-hidden="true">
            {">_"}
          </span>
          [APP NAME]
        </a>

        <nav aria-label="Main" className="flex items-center gap-1">
          <a
            href="#examples"
            // tap-target: the label is 11px chrome, but the TARGET is 44px
            // — the floor is the box a thumb hits, not the glyph on it
            // (DESIGN.md §4b rule 2).
            className="label-mono tap-target inline-flex items-center px-3 text-text-secondary hover:text-primary"
          >
            Examples
          </a>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeSwitcher />
          <a
            href="#create"
            className="min-h-11 rounded-md bg-primary px-4 py-2 text-body-sm font-semibold text-on-primary"
          >
            Create example
          </a>
        </div>
      </div>
    </header>
  );
}

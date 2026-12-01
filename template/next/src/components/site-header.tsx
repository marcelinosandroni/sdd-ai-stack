import { ThemeSwitcher } from "@/shared/ui/theme-switcher";

/**
 * The site header.
 *
 * Lives in `src/components/`, not in `src/shared/ui/`: `shared/` is the design
 * system (domain-neutral), and this is app chrome — it names the product and
 * the routes, which only this app knows. SDD/ARCHITECTURE.md §2.
 *
 * Sticky and translucent on purpose: on a page as short as a landing page it
 * is mostly furniture, but the visitor who scrolls must always see the way
 * into the app. The blur reads as chrome without a solid band cutting the
 * hero in half.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-surface-raised/80 backdrop-blur-xl">
      <div className="container-grid flex h-14 items-center justify-between gap-4">
        <a
          href="/"
          className="tap-target flex items-center gap-2 font-mono text-sm font-semibold text-text-primary"
        >
          <span className="text-primary" aria-hidden="true">
            {">_"}
          </span>
          [APP NAME]
        </a>

        {/*
          The nav scrolls instead of wrapping on a phone: six labels plus the
          brand and the CTA do not fit 390px, and a second row would double the
          header height. The mask fade says "there is more" — without it the
          last label is simply cut, which reads as a bug rather than as an
          invitation.
        */}
        <nav
          aria-label="Main"
          className="nav-scroller flex items-center gap-1 overflow-x-auto"
        >
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="btn-ghost tap-target whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeSwitcher />
          <a href="/app" className="btn-secondary tap-target whitespace-nowrap">
            Open app
          </a>
        </div>
      </div>
    </header>
  );
}

/** Section links of the landing page. Keep them in sync with the page itself. */
const NAV = [
  { href: "/#product", label: "Product" },
  { href: "/#numbers", label: "Numbers" },
  { href: "/#stack", label: "Stack" },
] as const;

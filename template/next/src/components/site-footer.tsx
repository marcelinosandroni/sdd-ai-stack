/**
 * The site footer.
 *
 * A landing page without a footer reads as unfinished: the visitor reaches the
 * end of the argument and finds nothing to hold on to. One row, the product
 * identity, the way in, and the small print — deliberately thin, because the
 * footer is metadata, not content.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle py-10">
      <div className="container-grid flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm font-semibold">
            <span className="text-primary" aria-hidden="true">
              {">_"}
            </span>{" "}
            [APP NAME]
          </p>
          <p className="mt-2 max-w-md text-body-sm text-text-secondary">
            [ONE-LINE DESCRIPTION — the same promise the hero makes, restated once.]
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-1">
          <a href="/" className="btn-ghost tap-target">
            Home
          </a>
          <a href="/app" className="btn-ghost tap-target">
            App
          </a>
        </nav>
      </div>

      <div className="container-grid mt-8">
        <p className="label-mono">© [YEAR] [COMPANY]. All rights reserved.</p>
      </div>
    </footer>
  );
}

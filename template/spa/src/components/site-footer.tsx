export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle py-10">
      <div className="mx-auto max-w-5xl px-6">
        <p className="font-mono text-sm font-semibold text-text-primary">
          <span className="text-primary" aria-hidden="true">
            {">_"}
          </span>{" "}
          [APP NAME]
        </p>
        <p className="mt-2 text-body-sm text-text-secondary">
          [ONE-LINE DESCRIPTION — the same promise the hero makes, restated once.]
        </p>
        <p className="label-mono mt-6">© [YEAR] [COMPANY]. All rights reserved.</p>
      </div>
    </footer>
  );
}

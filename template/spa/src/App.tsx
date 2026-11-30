import { useCallback, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Example } from "@/features/example/domain/example.schema";
import { CreateExampleForm } from "@/features/example/ui/create-example-form";
import { ExampleList } from "@/features/example/ui/example-list";
import { MatrixTerminal } from "@/shared/ui/terminal/matrix-terminal";
import "@/shared/ui/terminal/matrix-terminal.css";

/**
 * A remount key, not a prop drill.
 *
 * The form creates an item; the list shows items. They need to agree, and the
 * cheapest honest way to say "the list is stale now" is to give it a new `key`,
 * so React remounts it and its effect re-reads the repository. Lifting both
 * into one state in `App` would work too — and would put a list refresh in the
 * same file as the page layout, which is the arrangement that grows into a
 * state manager.
 */
export default function App() {
  const [generation, setGeneration] = useState(0);
  const onCreated = useCallback((_example: Example) => setGeneration((n) => n + 1), []);

  // Replace with a real submit — a POST, a form action, an email client. The
  // point of showing it here is that the integration is one function, not a
  // rewrite.
  const handleTerminalMessage = useCallback((message: string) => {
    console.info("[matrix-terminal] would send:", message);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero: the first thing a visitor reads. The editorial serif is the
            design system's voice for a headline, not decoration. */}
        <section className="mx-auto max-w-5xl px-6 py-16">
          <p className="label-mono">[PRODUTO]</p>
          <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-text-primary text-balance">
            [HERO HEADLINE AQUI]
          </h1>
          <p className="mt-4 max-w-2xl text-body-lg text-text-secondary">
            [Subtítulo de uma linha explicando o que o produto faz.]
          </p>
        </section>

        {/* The example slice: the live reference for src/features/example. */}
        <section className="mx-auto grid max-w-5xl gap-8 px-6 pb-20 md:grid-cols-2">
          <div id="create">
            <h2 className="label-mono">Create example</h2>
            <div className="mt-4">
              <CreateExampleForm onCreated={onCreated} />
            </div>
          </div>

          <section id="examples" aria-labelledby="examples-heading">
            <h2 id="examples-heading" className="label-mono">
              Examples
            </h2>
            <div className="mt-4">
              <ExampleList key={generation} />
            </div>
          </section>
        </section>
      </main>

      <SiteFooter />

      {/* The design system's own opener. `onSend` is the only integration point
          and it is optional: remove it and the terminal still runs, it simply
          goes nowhere. Replace it with a real submit and the component does not
          change. */}
      <MatrixTerminal
        lang={document.documentElement.lang}
        onSend={handleTerminalMessage}
      />
    </div>
  );
}

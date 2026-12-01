import { KpiCard } from "@/shared/ui";

/**
 * The public landing page.
 *
 * This is the FIRST thing a visitor sees, so it is also the template's design
 * argument: every class here is a token from src/app/theme.css (via
 * globals.css), and the page demonstrates the design system by using it —
 * hero, stat cards, chips — rather than by explaining it.
 *
 * Everything in [BRACKETS] is a placeholder. Replace them all on day one: a
 * landing page that still says [APP NAME] is worse than no landing page.
 *
 * The section ids are the header nav's targets (src/components/site-header.tsx):
 * rename one and you rename the other.
 */
export default function HomePage() {
  return (
    <>
      <section id="product" className="border-b border-border-subtle">
        <div className="container-grid py-16 lg:py-24">
          <p className="label-mono inline-flex items-center gap-2">
            <span className="status-dot" />
            [PRODUTO]
          </p>

          <h1 className="mt-4 text-display-hero-mobile font-extrabold tracking-tight text-balance lg:text-display-hero">
            [HERO HEADLINE AQUI]
          </h1>

          <p className="mt-6 max-w-2xl text-body-lg text-text-secondary">
            [Subtítulo de uma linha explicando o que o produto faz.]
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#numbers" className="btn-primary">
              Ver números
            </a>
            <a href="/app" className="btn-secondary">
              Abrir o app
            </a>
          </div>
        </div>
      </section>

      <section id="numbers" className="container-grid py-16 lg:py-20">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Usuários ativos" value="12,4 mil" sub="últimos 30 dias" />
          <KpiCard label="Throughput" value="100M/dia" sub="requisições processadas" />
          <KpiCard label="Latência p99" value="42ms" sub="região São Paulo" />
          <KpiCard label="Disponibilidade" value="99,98%" sub="últimos 90 dias" />
        </div>
      </section>

      <section id="stack" className="border-t border-border-subtle">
        <div className="container-grid py-16 lg:py-20">
          <p className="label-mono">Stack</p>
          <h2 className="mt-3 text-headline-md">Tecnologia em produção</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {STACK.map((tech) => (
              <span key={tech} className="chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

const STACK = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind v4",
  "PostgreSQL",
  "Prisma",
  "Zod",
  "Vitest",
  "Playwright",
];

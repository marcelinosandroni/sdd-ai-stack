# 🟠 SVELTE

> **Svelte compiles away. The cost is in the compile step, not the bundle.**
> Svelte 5 runes, or SvelteKit. Spine: [clean-code.md](./clean-code.md).
> Language: [javascript.md](./javascript.md). Types: [typescript.md](./typescript.md).

---

## 🎯 Versions

| Piece | Version | Check |
| --- | --- | --- |
| Svelte | 5.3x (runes: `$state`, `$derived`, `$props`, `$effect`) | `npm ls svelte` |
| SvelteKit | 2.4x (SSR, routing, load, form actions) | `npm ls @sveltejs/kit` |
| Vite | 7.x | — |
| `svelte-check` | 4.x | mandatory in CI |
| Tailwind (if used) | 4.x — CSS-first, **no** `tailwind.config.js` | — |
| State | runes + context | a store library only if you already have one |

Pin these. `^` on SvelteKit is how a minor bump breaks a build at 23:00.

---

## 🚨 Rules

1. **Runes, not stores, in new code.** `writable`/`readable` are the legacy API.
2. **SvelteKit for anything with routing.** Plain Svelte only for an embeddable widget.
3. **One component per file.** `InvoiceCard.svelte`.
4. **`$derived` for anything computed.** `$derived.by(() => …)` when the derivation is a
   block, not an expression.
5. **`$effect` only for real side effects**: DOM, analytics, `setInterval`, sockets. It must
   return its cleanup. Never use it to synchronise two pieces of state.
6. **`$props()` with types**, `$bindable()` for two-way. No `export let` in new code.
7. **`{#each … (item.id)}` — the key is mandatory.** An index key is not a key.
8. **`svelte-check` in CI.** Types inside templates are real; verify them.
9. **`load` in `+page.ts` / `+page.server.ts`, not in the component.** The component renders.
10. **Form actions over endpoints** (`+page.server.ts` actions) + `use:enhance`. Never a
    manual `fetch` + POST.
11. **No `$:` statements.** Svelte 4 API; it hides ordering.
12. **`$app/state` over `$app/stores`.** `page`, `navigating`, `updated` are runes now.
13. **Styles scoped by default.** `:global()` only where truly needed, and never to reach a
    parent.
14. **Never `bind:` to a prop you did not declare `$bindable()`.**
15. **`$state.raw` for large immutable data** (a 3 MB corpus): no deep proxy, no cost.
16. **`<script lang="ts">` always.** A `.svelte` file without `lang="ts"` is unchecked.

---

## 📂 Layout (SvelteKit)

```text
src/
├── lib/
│   ├── features/billing/
│   │   ├── components/InvoiceCard.svelte
│   │   ├── components/InvoiceList.svelte
│   │   ├── invoice.ts          # types + pure functions
│   │   └── api.ts              # fetch + mappers
│   └── shared/components/      # generic
├── routes/
│   ├── +layout.svelte
│   ├── +layout.server.ts       # session, feature flags
│   ├── +error.svelte
│   ├── +page.server.ts         # load
│   └── invoices/
│       ├── +page.svelte        # render only
│       └── +page.server.ts     # load + actions
├── app.d.ts                    # App.Locals, App.PageData
└── hooks.server.ts             # auth, guards
```

**`+page.svelte` renders. `+page.server.ts` fetches and mutates.** That split is the
framework's main gift; blurring it gives up SSR, parallel loading and progressive
enhancement at once.

---

## 🎯 Runes

```svelte
<script lang="ts">
  import { page } from '$app/state';

  let { invoiceId, onselect }: { invoiceId: string; onselect?: (id: string) => void } = $props();

  let notes = $state('');
  let rows = $state.raw<Row[]>([]);          // big, replaced whole, never mutated in place

  const canSubmit = $derived(notes.trim().length > 0);
  const summary = $derived.by(() => `${rows.length} rows · ${notes.length} chars`);

  $effect(() => {
    const timer = setInterval(() => load(), 30_000);
    return () => clearInterval(timer);       // cleanup is mandatory
  });

  async function load() {
    const res = await fetch(`/api/rows?invoice=${invoiceId}`);
    rows = await res.json();                 // replace, do not push into a raw array
  }
</script>

<input bind:value={notes} disabled={!canSubmit} />
<button onclick={() => onselect?.(invoiceId)} disabled={!canSubmit}>Save</button>
<p>{summary}</p>
```

| Rune | Use for | Never for |
| --- | --- | --- |
| `$state` | values the UI mutates | server data you only read |
| `$state.raw` | big arrays/objects replaced whole | a list you `push` into |
| `$derived` | computed values | side effects |
| `$derived.by` | multi-line derivation | async work |
| `$effect` | DOM, timers, subscriptions | copying one state into another |
| `$effect.pre` | reading the DOM before paint | business logic |
| `$props` | inputs | globals |
| `untrack` | reading a value without subscribing | hiding a real dependency |

---

## 🧩 Snippets and composition

Slots are gone. `{#snippet}` declares a piece of template, `{@render}` places it, and
`children` is the default slot.

```svelte
<!-- Card.svelte -->
<script lang="ts">
  let { title, children, footer }: { title: string; children: Snippet; footer?: Snippet } = $props();
</script>

<section class="card">
  <h2>{title}</h2>
  {@render children()}
  {#if footer}{@render footer()}{/if}
</section>
```

```svelte
<Card title="Today">
  <p>Body</p>
  {#snippet footer()}<small>12 Dec</small>{/snippet}
</Card>
```

A snippet is the answer to "component with five slots" — do not build one component per
slot.

---

## 🔌 SvelteKit specifics

| Concern | Do | Never |
| --- | --- | --- |
| Data loading | `load` in `+page.ts` (universal) or `+page.server.ts` (server-only) | `onMount` + `fetch` |
| Mutations | form actions + `use:enhance` | `fetch('/api/…')` from the client |
| Secrets | `+page.server.ts` / `hooks.server.ts` / `$lib/server/*` | `PUBLIC_`-prefixed env |
| Auth | `hooks.server.ts`, `event.locals`, typed in `app.d.ts` | a client-side route check |
| SEO | `<svelte:head>` | mutating `document.title` in an effect |
| Streaming | `return { slow: promise }` in `load`, `{@await}`/`{#await}` in the template | awaiting the whole page |
| Errors | `error(status, message)` + `+error.svelte` | `try/catch` inside the component |
| Client-only | `browser` from `$app/environment`, or an effect | top-level `window` |
| Prerender | `export const prerender = true` per route | prerendering an authed page |
| Static shell | `export const csr = false` where there is no interactivity | disabling CSR everywhere |

```ts
// src/app.d.ts — the only place Locals is declared
declare global {
  namespace App {
    interface Locals { userId: string | null }
    interface PageData { user?: { id: string; name: string } | null }
  }
}
export {};
```

---

## 🛡️ Boundaries and failure

`svelte:boundary` isolates a crash: the page keeps working when one subtree throws.

```svelte
<svelte:boundary>
  {@render children()}

  {#snippet failed(error, reset)}
    <p role="alert">This part failed. <button onclick={reset}>Try again</button></p>
  {/snippet}
</svelte:boundary>
```

A boundary is not a substitute for `+error.svelte` (route-level load failure) and not a
substitute for validation. It catches the bug you did not foresee.

---

## 🎨 Styling

| Concern | Do | Never |
| --- | --- | --- |
| Default | scoped `<style>` in the component | a global stylesheet for component styles |
| Tokens | CSS custom properties from the design system | a hex value in a component |
| Dark mode | `class="dark"` on `<html>`, tokens flip | a second stylesheet |
| Dynamic | `style:` directive, or `class:name={cond}` | string-concatenated class names |
| Library | Tailwind **or** plain CSS. Pick one per project | mixing both in one component |

**Pick one, and write it down in `APP-STACK.md`.** A project that mixes them doubles the
cost of every UI task, because the agent has to guess which system the next component obeys.

### Tailwind 4 is CSS-first

There is no `tailwind.config.js`. Tokens live in CSS and become utilities:

```css
@import 'tailwindcss';

@theme {
  --color-surface: #0b0c0e;
  --color-text-secondary: #9aa3ad;
  --font-sans: Manrope, system-ui, sans-serif;
}
```

`bg-surface`, `text-text-secondary` and `font-sans` now exist. Wire it with
`@tailwindcss/vite` — the PostCSS path is the legacy one.

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ plugins: [tailwindcss(), sveltekit()] });
```

---

## 🧪 Testing

| Layer | Tool | Notes |
| --- | --- | --- |
| Components | Vitest + `@testing-library/svelte` | query by role, never by class |
| Pure functions | Vitest | no DOM needed |
| `load` / actions | Vitest calling the exported function with a fake `RequestEvent` | not a full HTTP round trip |
| E2E | Playwright | `webServer` boots `vite preview` after `vite build` |

```ts
it('disables save until a note exists', async () => {
  const { getByRole } = render(InvoiceCard, { invoiceId: 'id-1' });

  expect(getByRole('button', { name: /save/i })).toBeDisabled();

  await userEvent.type(getByRole('textbox'), 'called');
  expect(getByRole('button', { name: /save/i })).toBeEnabled();
});
```

Query by role, not by class. A refactor should not be able to break the suite.

**Never snapshot a component.** A snapshot records the markup, not the behaviour, and it
passes while the screen is broken. UI is proven by E2E.

`@testing-library/svelte` renders in jsdom. When a test needs real layout, focus or
`dialog.showModal()`, use `vitest-browser-svelte` (real browser) — jsdom does not implement
either.

---

## 🚀 Adapters

| Target | Adapter | Note |
| --- | --- | --- |
| Vercel | `@sveltejs/adapter-vercel` | pin `runtime: 'nodejs22.x'`; Node runtime cannot stream a raw body the way edge can |
| Node server | `adapter-node` | build once, `node build` |
| Static | `adapter-static` | only for a truly static site; loses form actions |
| Anything else | `adapter-auto` | resolves at build time — fine locally, opaque in CI |

```js
// svelte.config.js
adapter: adapter({ runtime: 'nodejs22.x' })
```

A function that must run longer than the platform default declares it:

```ts
export const config = { maxDuration: 60 };
```

---

## 🚫 Smells specific to Svelte

| Smell | Fix |
| --- | --- |
| `export let` in new code | `$props()` |
| `writable` stores | runes |
| `$:` reactive statements | `$derived` |
| `$effect` assigning state | `$derived` |
| `$effect` doing a fetch that `load` could | `load` |
| `{#each}` without a key, or keyed by index | `(item.id)` |
| Fetch in `onMount` | `load` |
| `fetch` POST from the client | form action |
| `push()` into a `$state.raw` array | reassign the array |
| Global CSS for component styles | scoped `<style>` |
| A `+page.svelte` with 200 lines of fetch logic | move to `+page.server.ts` |
| Secret in a `PUBLIC_` var | `$lib/server/*` |
| `$effect` with no cleanup | return the disposer |
| `:global()` to style a child from the parent | pass a class prop |
| `bind:` on a plain prop | `$bindable()` |
| Awaiting everything in `load` | return the promise, stream it |

---

## 📎 Commands

```bash
npm run build
npm run preview
npm run check        # svelte-check — must be in CI
npm run test
npm run lint
```

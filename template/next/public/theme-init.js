/*
 * The theme boot — runs before the first paint, and that timing is the entire
 * point. Without it, a visitor whose stored theme is Phosphor receives Carbon
 * HTML and watches it flip: the exact flash of wrong palette a theme picker
 * exists to avoid.
 *
 * A separate file, not an inline handler, because the template's lint forbids
 * the inline shapes (declarations inside the block, an unused catch binding).
 * It is also cacheable.
 *
 * The storage key and the two ids are literals, not imports: this runs before
 * any bundle exists. src/shared/lib/theme.ts owns the typed contract, and its
 * unit test pins the key's shape and the id set so the two cannot drift.
 */
(() => {
  let stored = null;
  try {
    stored = window.localStorage.getItem("sdd:theme:v1");
  } catch {
    /* Private browsing, a blocked context, or a server render: all look like
       "no storage". The page stays at its default palette, which is exactly
       what the default is for. */
  }
  if (stored === "carbon" || stored === "phosphor") {
    document.documentElement.setAttribute("data-theme", stored);
  }
})();

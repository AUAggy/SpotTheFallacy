# Upgrade notes

Durable conclusions from the 2026-09 dependency audit snapshot (local file since deleted). Re-run the check anytime: `npm outdated react react-dom typescript vite tailwindcss`.

All packages were fully patched within their declared major ranges; what is pending are major jumps only. Recommended order when attempted:

1. **TypeScript: stay on 5.9.x.** TS 7 is the new Go-based compiler line; revisit once it settles.
2. **Vite 5 → 7** first: build tooling, low app-code impact, `vitest` follows.
3. **React 18 → 19** next, in one pass with its one peer pin: check that `next-themes` accepts React 19.
4. **Tailwind 3 → 4 last**: configuration moves to CSS-first, the pages need a visual pass. Run `copy_harness.py` across 320/390/768/1440 px as the safety net.

shadcn-ui and Radix were removed in January 2027; the one shared component is `src/components/ui/button.tsx`.

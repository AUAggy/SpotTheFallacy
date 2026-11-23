# Upgrade notes

Durable conclusions from the 2026-09 dependency audit snapshot (local file since deleted). Re-run the check anytime: `npm outdated react react-dom typescript vite tailwindcss`.

All packages were fully patched within their declared major ranges; what is pending are major jumps only. Recommended order when attempted:

1. **TypeScript: stay on 5.9.x.** TS 7 is the new Go-based compiler line; revisit once it settles.
2. **Vite 5 → 7** first: build tooling, low app-code impact, `vitest` follows.
3. **React 18 → 19** next, in one pass with its peer pins: `next-themes`, `react-day-picker`, and `vaul` still declare React 18 peer ranges.
4. **Tailwind 3 → 4 last**: configuration moves to CSS-first, shadcn components need a visual pass. Run `copy_harness.py` across 390/768/1440 px as the safety net.

shadcn-ui is vendored (`src/components/ui/`, scaffolded via the CLI in `components.json`); "updating" means re-running the CLI per component and diffing.

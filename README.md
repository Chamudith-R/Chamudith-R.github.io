# Chamudith — 3D portfolio (V6)

React + Three.js (react-three-fiber) + Vite. Deploys to GitHub Pages with the existing workflow.

    cd web && npm ci && npm run dev      # develop
    cd web && npm run build              # production build

## What changed from V5
- **Props rebuilt** (`web/src/scene/props.tsx`): cap, scout medal, atom, open book, microscope, prism.
  Bevelled/lathe geometry, one shared material set, auto-fit to a common size.
- **Layout**: 3 props per side, clear of the head. Timeline copy alternates sides so text never covers the
  focused prop; props on the text side tuck away (`Milestones` in `scene/Scene.tsx`).
- **Avatar** optimised 13.5 MB -> 1.4 MB (`tools/optimize-model.mjs`; original kept in `source-assets/`).
- **Styles**: one stylesheet (`web/src/styles.css`) replacing four layered generations. Self-hosted fonts.
- Removed the depth-of-field pass (it raised a GL error every frame), `postprocessing`, `zustand`, dead files.
- Dev-only prop inspector: `npm run dev`, then open `/?gallery=cap` (also medal, atom, book, microscope, prism; `&ry=0.5&rx=0.3` to rotate).

## Adding work
- **Graphic design**: drop a webp into `web/public/images/design/` and add a line to `web/src/data/designs.ts` (id = file name, title, tag, pixel size). The two Physics Society posters have their phone numbers blurred; swap in the originals if you want them visible.
- **Project**: add `web/src/content/works/<slug>.md` (see `pulsar.md`) and a card/item in `web/src/data/works.ts`.

## Tuning
- Prop positions: `SLOTS` in `scene/Scene.tsx`. Camera per chapter: `shots` (same file).
- Prop size: `PROPS[].size` at the bottom of `scene/props.tsx`.
- Copy: `App.tsx` (hero, contact), `ui/Resume.tsx` (timeline), `data/works.ts` + `content/works/*.md` (projects).

## Credit
Scroll-driven 3D portfolio approach adapted from Sen Zheng's MIT-licensed project (see `LICENSE`).

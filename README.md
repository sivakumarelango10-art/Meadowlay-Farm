# Meadowlay Farm (concept site)

Scroll-driven landing page for a fictional pasture-raised egg farm, rebuilt from the reference recording in `reference/demo.mp4` (kept in the repo as a design reference, not shipped with the site).

```
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

Stack: Vite + TypeScript, GSAP ScrollTrigger, Lenis smooth scroll, Bricolage Grotesque (self-hosted), Phosphor icons.

All imagery is photographic, in `public/img/`. The hens, eggs and cartons are Wikimedia Commons photos cut out with a local
segmentation model (rembg, `isnet-general-use`) and colour graded. The pulp cartons were re-tinted and their eggs recoloured
to make the all-brown and all-white versions. The nest was built from a real straw photo. Every source, author and licence
is listed on `public/credits.html`, which the footer links to. CC BY-SA sources stay under their licence.

The walking hen is real footage: one full stride (32 frames) of a 4K Pexels clip, cut out frame by frame, aligned on her feet
and packed into `public/img/hen-walk-cycle.webp` (8 x 5 grid, frame 0 is a standing pose). `walkHen()` in `src/main.ts` picks
the frame from the distance she has travelled, so her feet stay planted instead of sliding.

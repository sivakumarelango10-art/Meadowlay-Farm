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

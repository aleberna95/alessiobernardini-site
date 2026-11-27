# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Sito personale `alessiobernardini.dev` — Next.js 16 App Router, esportato in statico (`output: "export"`) e servito da Firebase Hosting. Una sola pagina (`app/page.tsx`) più `/privacy` e `/qr` (redirect del QR del biglietto da visita). Il sito è **solo in italiano**, non ha integrazioni con il CRM né form: i contatti sono link (email, WhatsApp, LinkedIn). Commenti e stringhe utente in italiano.

## Commands

Da `site/` (unico `package.json`; la root del repo contiene `firebase.json` e documenti storici):

```bash
npm run dev            # dev server
npm run build          # next build -> site/out/
npm run build:check    # build + verify-seo.mjs su site/out/
npm run lint           # eslint
npm run verify:seo     # controlla out/: robots, sitemap, llms.txt, og-image, canonical, JSON-LD
npm run verify:posthog # verifica la chiave PostHog di .env.local
npm run generate:og    # rigenera public/og-image.png (@napi-rs/canvas, font da @fontsource)
npm run deploy         # build + firebase deploy --only hosting
```

Nessun test runner. TypeScript viene controllato da `next build`. Env opzionali: `NEXT_PUBLIC_POSTHOG_KEY` e `NEXT_PUBLIC_POSTHOG_HOST` (senza chiave PostHog non fa nulla).

## Architettura

- Export statico: niente API route, SSR, middleware né ottimizzazione di `next/image`. `trailingSlash: true`.
- `app/page.tsx` (server component): `ParticleField`, `Nav` e, dentro `<main>`, le sezioni `Hero`, `About`, `PersonalProjects`, `ClientWork`, `Experience`, `Sites`, `Contact` (in `components/sections/`).
- **Contenuti**: tutto in `lib/content.ts` (testi, link, contatti `CONTACT`, forma delle particelle per sezione). Per cambiare un testo si tocca solo quel file.
- Primitivi UI in `components/ui/` (`Card`, `Tag`, `Eyebrow`, `ExternalLink`); icone dei canali in `components/icons/BrandIcons.tsx` (SVG reali Lucide/Simple Icons, origine e licenza nel commento in cima).
- Stile: Tailwind 4; i colori sono token `@theme` in `app/globals.css` (`ink`, `body`, `accent`, ...). L'hover delle card è solo CSS.
- Font self-hosted con `@fontsource-variable` (Space Grotesk, Inter, JetBrains Mono), importati in `app/layout.tsx`; variabili `--font-display`, `--font-body`, `--font-mono` in `globals.css`. Niente Google Fonts.

### ParticleField

`components/ParticleField.tsx` (client) disegna su un canvas fisso a tutto schermo (dietro ai contenuti) le particelle che formano la sagoma di un testo. Ogni `<section>` ha `data-shape="..."` (es. `AB`, `ZERO`, `@`): lo scroll (listener passive con throttling rAF) sceglie come attiva l'ultima sezione il cui bordo superiore è sopra metà viewport, e le particelle si dispongono su quella forma. I nomi si leggono dal DOM una volta sola al mount. Per una nuova sezione basta aggiungere `data-shape`. Il puntatore respinge le particelle; il loop si ferma con la scheda nascosta; con `prefers-reduced-motion` non c'è loop né oscillazione, si ridisegna solo al cambio sezione o dimensione. Il campionamento aspetta `document.fonts.load` della famiglia `"Space Grotesk Variable"`. La bozza di riferimento è in `docs/specs/bozza-sito-approvata.html`.

### Analytics

`components/analytics/PostHogProvider.tsx` inizializza PostHog solo se c'è la chiave: `persistence: 'memory'` (niente cookie), `autocapture: false`, niente session recording, survey e heatmap. Non attivare l'autocapture. Evento custom: `contact_click` con `{ channel: 'email' | 'whatsapp' | 'linkedin' }`, inviato da `components/ContactLink.tsx`.

### SEO

Metadata in `app/layout.tsx`, JSON-LD (`Person` e `ProfessionalService`) in `components/StructuredData.tsx`, `app/robots.ts` e `app/sitemap.ts` (`/` e `/privacy/`), `public/llms.txt` scritto a mano (aggiornalo se cambia ciò che il sito dice). `scripts/verify-seo.mjs` fa i controlli su `out/`: esegui `npm run build:check` prima di considerare chiuso un lavoro SEO.

### Altre convenzioni

- Alias `@/*` → radice di `site/`.
- File: `kebab-case` per lib/script, `PascalCase.tsx` per i componenti.
- `/qr` (`app/qr/`): `QrReveal.tsx` disegna su un canvas le particelle del sito (logica condivisa in `lib/particles.ts`, usata anche da `ParticleField`). Ogni particella fa un tween curvo (Bézier quadratica, easeOutBack con anticipazione, ritardo proprio a onda): si compone nel QR (matrice 25×25 di `buildCells()`, dal centro verso i bordi, 0-~2,8 s), una linea blu lo scansiona (2,7-3,8 s, i finder restano navy), poi morph in "AB" da sinistra a destra (4-~6,2 s) e a 6,6 s parte `window.location.replace('/')` (350 ms con reduced motion, QR fermo). La molla resta solo per la repulsione del puntatore, come offset. Costanti di timeline in cima al file. Fallback `<noscript>` con meta refresh, `noindex`.
- `firebase.json` (root) serve `site/out`; non ha rewrite per `/qr`.
- Specifica del redesign e esiti: `docs/specs/redesign-2026.md`.

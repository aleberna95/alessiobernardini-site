# /qr con le particelle — specifica di esecuzione

> Per l'esecutore (Sonnet). Branch `redesign-2026`, già attivo. Un commit per fase, in italiano. **Non fare push.**
> Prima di iniziare leggi `site/CLAUDE.md`, `site/components/ParticleField.tsx`, `site/app/qr/*` e `docs/specs/bozza-sito-approvata.html`.

## Obiettivo

`/qr` è la pagina su cui arriva chi scansiona il QR del biglietto da visita. Adesso è un'animazione scura e vecchia stile. Va rifatta nello stile del sito nuovo:

1. **Sfondo chiaro**: `#F6F7F9`, con le particelle del sito (stessi colori, stesse dimensioni, stessa fisica).
2. **Fase QR (0 → 1100 ms)**: le particelle partono sparse a caso su tutto lo schermo e volano a comporre un **QR code** (la matrice 25×25 di `buildCells()`, che resta com'è).
3. **Fase scan (1100 → 1900 ms)**: il QR resta fermo e una sottile linea `#2F6FD0` lo scansiona dall'alto in basso.
4. **Fase AB (1900 → 2700 ms)**: le particelle si staccano dal QR e si ricompongono nella sigla **"AB"**, la stessa forma dell'hero della home.
5. **Redirect (2900 ms)**: `window.location.replace('/')`. Nella home le particelle ripartono e formano "AB": l'effetto è di continuità.

## Fase 1 — modulo condiviso

Crea `site/lib/particles.ts`, puro, senza React, e spostaci da `ParticleField.tsx`:

- `sampleShape(text, count)`, identica a quella attuale;
- le costanti dei colori;
- il nome della famiglia di font;
- la costante `SPRING` (0.018), la costante `FRICTION` (0.86) e i parametri di repulsione;
- una funzione `waitForDisplayFont()`.

Poi `ParticleField.tsx` deve importarle da lì. **Nessun cambio di comportamento sulla home.** Commit.

## Fase 2 — `QrReveal.tsx` su canvas

Riscrivi `app/qr/QrReveal.tsx` come client component con un unico `<canvas>` fisso a tutto schermo. Tieni `buildCells()` e i timer, che diventano costanti in cima al file:

```ts
const QR_AT = 0        // le particelle partono verso il QR
const SCAN_AT = 1100   // inizia la linea di scansione
const AB_AT = 1900     // le particelle vanno verso "AB"
const REDIRECT_AT = 2900
const REDUCED_REDIRECT_AT = 350
```

### Particelle

Si usano le stesse regole del sito:

- **Quantità:** `width < 720 ? 1300 : 2600`. Sono meno della home, perché il QR è più piccolo.
- **Raggio:** `1.2 + Math.random() * 2.6`, con un tetto: non più grande di ~45% del lato di un modulo del QR. Su schermi piccoli il QR ha moduli piccoli e particelle troppo grosse lo renderebbero illeggibile. Calcola `maxR = moduleSize * 0.45` e fai `r = Math.min(r, maxR)`.
- **Colori:** i tre colori del sito, con alpha 0.9 anche su mobile (qui non c'è testo dietro).

### Target QR

- Lato del QR: `side = Math.min(w, h) * (w < 900 ? 0.72 : 0.42)`. Centro: `(w/2, h*0.44)`. `moduleSize = side / 25`.
- Distribuisci le particelle sulle celle scure in modo uniforme, con `i % cells.length`. Ogni particella ha un punto casuale **dentro** il quadrato della sua cella, lasciando un margine del 12% per lato, così ogni modulo si legge come un quadratino pieno.
- Le particelle delle celle `finder` sono sempre di colore navy (`rgba(6,17,31,0.9)`), così i tre quadrati agli angoli si riconoscono subito come QR. Tutte le altre restano col colore casuale del sito.

### Target AB

- Usa `sampleShape('AB', count)`.
- Box: `boxW = w < 900 ? w * 0.9 : w * 0.5`, `boxH = boxW * 0.5625`, centro `(w/2, h*0.44)`.
- Nella fase AB le particelle dei finder tornano al loro colore casuale. Il colore deve passare in modo graduale: interpola alpha o colore in 400 ms, oppure, più semplice, cambia il colore quando la particella è a meno di 20px dal target AB.

### Fisica

- Per tutte e tre le fasi la molla è `0.045` e l'attrito `0.82`: il QR deve formarsi in circa 1 s, quindi serve più rapidità della home. Dichiarale come costanti con un commento.
- La repulsione dal puntatore resta uguale alla home: `pointermove` su window, anche col touch.
- Durante la fase QR e la fase scan l'oscillazione `sin/cos` resta, ma con ampiezza 0.4, altrimenti il QR "trema".

### Linea di scansione

- Si disegna sul canvas da `SCAN_AT` ad `AB_AT`.
- È una linea orizzontale larga quanto il QR più 16px, spessa 2px, `#2F6FD0`, con un alone: `shadowBlur` 12 e `shadowColor` `rgba(47,111,208,0.6)`.
- Va dall'alto al basso del QR con easing `easeInOutCubic`.
- Le particelle a meno di 10px dalla linea diventano per un attimo di colore `#4C9BFF`.

### Testo e controlli (HTML sopra il canvas, `z-index` 2)

- In basso, centrato a `bottom: max(48px, env(safe-area-inset-bottom) + 32px)`, metti la didascalia `› ti porto sul sito`.
  - Font JetBrains Mono (`var(--font-mono)`), 13px, `#5B6B7F`.
  - La `›` è `#2F6FD0`.
  - Dopo il testo c'è un cursore lampeggiante: un rettangolo 7×14 `#2F6FD0`, che lampeggia con `@keyframes` a 1 s.
- Il pulsante `salta →` è un link testuale sotto la didascalia: 12px, `#7A8899`, `#0E1A2B` in hover, area di tocco di almeno 44px di altezza.
- In alto a sinistra metti il logo del sito, come nella Nav: il quadrato 32px navy con "B" bianca e "A" `#4C9BFF`, a `top: 18px`, `left: clamp(20px, 5vw, 64px)`.
- Tieni il contenitore con `role="status"`, `aria-live="polite"` e `aria-label`. Il canvas va con `aria-hidden`.
- Tieni il `<link rel="prefetch" href="/">`.

### Font, avvio, reduced motion

- Aspetta `waitForDisplayFont()` prima di campionare "AB", ma **non** prima di far partire il QR: il QR non dipende dal font.
  - Il timeline parte subito.
  - Il campionamento di "AB" si fa in parallelo.
  - Se a `AB_AT` il font non è ancora pronto, aspetta al massimo altri 300 ms. Poi campiona lo stesso, col fallback Arial.
- `prefers-reduced-motion`:
  - niente animazione;
  - disegna una sola volta il QR fermo, con le particelle già in posizione;
  - redirect a `REDUCED_REDIRECT_AT`.
- Tieni il fallback `<noscript>` in `page.tsx`.
- Su unmount: `cancelAnimationFrame`, `clearTimeout` e rimozione dei listener.
- Non usare `useState` per lo stato per-frame.

### Pulizia

- Elimina `qr.module.css`. Se serve CSS per il cursore e il layout, usa un piccolo CSS module nuovo oppure Tailwind, con i token di `globals.css`.
- Niente riferimenti a `--font-geist-*`.

Commit.

## Fase 3 — verifica e documentazione

1. `cd site && npm run lint && npm run build:check`: tutto verde.
2. Servi `site/out` con `npx serve site/out -l 4173`. Con Playwright Python e `/usr/bin/google-chrome`, come nel redesign:
   - apri `/qr/` a 390×844 e a 1440×900;
   - fai gli screenshot a 900 ms, 1500 ms e 2600 ms dal `load`;
   - salvali in `/home/claude/redesign-shots/qr-{mobile,desktop}-{900,1500,2600}.png`.
   
   Guardali con il tool Read. A 900–1500 ms deve vedersi un QR riconoscibile, con i tre quadrati agli angoli. A 2600 ms deve vedersi "AB". Verifica anche che dopo circa 3 s l'URL sia `/`.
   
   Se il QR non si legge bene a 390px, alza `side` o abbassa il tetto del raggio, poi ripeti.
3. Aggiorna la riga su `/qr` in `site/CLAUDE.md`.
4. In fondo a questo file aggiungi `## Esiti`. Commit.

Rispondi con: i commit, l'esito di lint e build, i percorsi degli screenshot, eventuali scostamenti.

## Esiti

Eseguito il 27 novembre 2026 sul branch `redesign-2026`, un commit per fase (nessun push).

- **Fase 1**: `site/lib/particles.ts` con `sampleShape`, colori, `FONT_FAMILY`, `SPRING`/`FRICTION` della home, parametri di repulsione, `waitForDisplayFont()` e due helper (`particleColors`, `colorIndex`). `ParticleField` li importa, comportamento invariato.
- **Fase 2**: `QrReveal.tsx` riscritto su canvas; `qr.module.css` eliminato; keyframe `qr-blink` aggiunto a `globals.css` (il resto è Tailwind).
- **Fase 3**: `npm run lint` e `npm run build:check` verdi. Screenshot in `/home/claude/redesign-shots/qr-{mobile,desktop}-{900,1500,2600}.png`: a 900 e 1500 ms il QR è riconoscibile con i tre finder navy e la linea di scansione, a 2600 ms si legge "AB". Dopo ~3 s l'URL è `/`. Nessun errore in console.

### Adattamenti

- Il campionamento di "AB" parte appena il font è pronto (in parallelo al QR), con fallback a `AB_AT + 300 ms`.
- `buildCells()` non ha più il campo `delay` (serviva solo allo stagger CSS rimosso).
- Il raggio è limitato a `moduleSize * 0.45` ad ogni frame (il raggio originale resta nella particella). A 390px il tetto (~5px) non scatta quasi mai.
- Con la linea di scansione le particelle vicine diventano `#4C9BFF`: a 390px sono tante insieme, il QR resta leggibile ma nel punto della linea il colore dei finder cambia temporaneamente.
- Non verificati nel browser: `prefers-reduced-motion` e la repulsione col touch.

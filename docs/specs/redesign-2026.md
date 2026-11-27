# Redesign 2026 — specifica tecnica di esecuzione

> Documento per l'esecutore (Sonnet). Esegui le fasi in ordine. Non inventare testi, non aggiungere funzioni, non cambiare stack.
> Il riferimento visivo **approvato** è `docs/specs/bozza-sito-approvata.html`: aprilo e leggilo tutto prima di iniziare. Colori, misure, testi e comportamento delle particelle vanno riprodotti **identici**, salvo le differenze elencate qui sotto.
> Lavora sul branch `redesign-2026`. Un commit per fase, messaggio in italiano, imperativo (es. `redesign: aggiunge lo sfondo a particelle`). **Non fare push.**

---

## 0. Contesto

- Repo: `/home/claude/alessiobernardini-site`. L'app è in `site/` (unico `package.json`). Deploy: push su `main` → GitHub Actions → `npm ci && npm run lint && npm run build:check` → Firebase Hosting (`site/out`).
- Stack che resta: Next.js 16 App Router con `output: "export"`, React 19, TypeScript strict, Tailwind 4. Leggi `site/CLAUDE.md` e `site/AGENTS.md`. Prima di scrivere codice Next leggi le guide pertinenti in `site/node_modules/next/dist/docs/` (metadata, fonts, static export): **questa versione di Next ha breaking change**.
- La parte offerte/lead del sito chiamava `/api/public/offers` e `/api/public/leads` del CRM: quegli endpoint **non esistono più** (rimossi nel CRM 2.0). Va eliminato tutto.
- Il nuovo sito è **solo in italiano**: il toggle IT/EN sparisce.

## 1. Cosa eliminare

Cancella questi file:

- `components/Services.tsx`, `components/Offers.tsx`, `components/LeadFormModal.tsx`, `components/Contact.tsx`, `components/About.tsx`, `components/Work.tsx`, `components/Sites.tsx`, `components/Hero.tsx`, `components/Nav.tsx`, `components/Footer.tsx`, `components/shared/MotionMain.tsx`
- `lib/translations.ts`, `lib/language-context.tsx`, `lib/hooks.ts`
- `public/next.svg`, `public/vercel.svg`, `public/window.svg`, `public/globe.svg`, `public/file.svg` (prima verifica con `grep -r` che nessuno li usi)

Poi:

- Riscrivi `lib/content.ts` da zero (vedi §3).
- Togli la dipendenza `motion` con `npm uninstall motion`. Se `app/qr` la usa, tienila e scrivilo negli esiti.
- Togli `NEXT_PUBLIC_CRM_API_URL` da `.env.example`, se c'è.
- Da `app/layout.tsx` togli `LanguageProvider` e i font Geist.

**Restano:**

- `app/qr/*`: non toccarlo, salvo gli import di file cancellati.
- `app/robots.ts`, `app/sitemap.ts`.
- `components/StructuredData.tsx` (va aggiornato).
- `components/analytics/PostHogProvider.tsx`.
- `app/privacy/page.tsx` (va aggiornata).
- Tutti gli `scripts/`.
- `public/logo.png`, `public/og-image.png` (rigenerato), `public/llms.txt` (riscritto).

## 2. Font (self-hosted, niente chiamate a Google)

- `npm i @fontsource-variable/space-grotesk @fontsource-variable/inter @fontsource-variable/jetbrains-mono`.
- Importa i tre CSS in `app/layout.tsx`.
- In `app/globals.css` definisci tre variabili CSS con fallback e usale nei componenti; non riscrivere i nomi dei font a mano in giro:
  - `--font-display: "Space Grotesk Variable", Arial, sans-serif`
  - `--font-body: "Inter Variable", Arial, sans-serif`
  - `--font-mono: "JetBrains Mono Variable", ui-monospace, monospace`
- Motivo: la build resta offline-safe e la privacy resta pulita, senza Google Fonts.
- Il canvas delle particelle deve usare il nome **esatto** della famiglia caricata (`"Space Grotesk Variable"`) e aspettare `document.fonts.load('700 100px "Space Grotesk Variable"')` prima di campionare le forme.

## 3. Contenuti — `lib/content.ts`

Una sola fonte. Esporta costanti tipizzate. **Nessun `Record<Lang,…>`.**

```ts
export const CONTACT = {
  email: 'alessiobernardinidev@gmail.com', // DA CONFERMARE con Alessio: il vecchio sito usava alebernardini95@gmail.com
  whatsappUrl: `https://wa.me/393347132869?text=${encodeURIComponent('Ciao Alessio, vorrei parlarti di un progetto.')}`,
  linkedinUrl: 'https://www.linkedin.com/in/alessiobernardini',
  vat: '02607070444',
} as const
```

Tutti i testi qui sotto vanno copiati **alla lettera** dalla bozza approvata, apostrofi tipografici `’` compresi.

- **Hero**:
  - eyebrow "Full Stack Developer · Ascoli Piceno";
  - h1 "Sviluppo software per aziende e professionisti.";
  - paragrafo "Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso.";
  - CTA "Vedi i progetti" (`#progetti`) e "Contatti" (`#contatti`).
- **Chi sono** (`#chi-sono`): eyebrow "01 · Chi sono", paragrafo e tre stat (8+ / 6+ / 4) come nella bozza.
- **Progetti personali** (`#progetti`): eyebrow "02 · Progetti personali", h2 "Zero", intro. Tre progetti `{ name, tag, description, stack, url, urlLabel }`:
  - Zero Finance → `https://zerofinance.it`
  - Zero Garage → `https://zerogarage.app`
  - Zero Fitness → `https://zerofitness.app` (dominio DA CONFERMARE, lascialo così)
  
  Sotto le card: "2026 · Lead Developer & Architect".
- **Clienti** (`#clienti`): eyebrow "03 · Progetti per clienti", h2 "Gestionali su misura", card Vinifera come nella bozza, con link a `https://viniferastudioenologico.it`.
- **Esperienza** (`#esperienza`): eyebrow "04 · Esperienza", h2 "Dove ho lavorato". Tre voci `{ company, period, current?, role?, description, stack? }`:
  - CambiaVerso: `current: true`, nessun ruolo né stack, descrizione "Ricerca e sviluppo.";
  - Acontel · Agritech 4.0;
  - OnMobility · Mobilità elettrica.
- **Siti** (`#siti`): eyebrow "05 · Siti", h2 "Online", due link: viniferastudioenologico.it e colleiano.it con le loro descrizioni.
- **Contatti** (`#contatti`): eyebrow "06 · Contatti", h2 "Hai un progetto in mente?", tre righe (vedi §6).
- **Footer**: "© {anno corrente} Alessio Bernardini · P.IVA 02607070444 · Privacy". "Privacy" è un link a `/privacy/`. L'anno si calcola a build time con `new Date().getFullYear()`.

Ogni sezione ha anche la **forma** delle particelle: `AB`, `8+`, `ZERO`, `CRM`, `R&D`, `WWW`, `@`, in quest'ordine. Mettila nei dati della sezione (campo `shape`).

## 4. Struttura dei componenti

```
app/page.tsx              server component: <ParticleField/> + <Nav/> + <main> sezioni </main>
components/ParticleField.tsx   'use client' — canvas fisso a tutto schermo (§5)
components/Nav.tsx             server — barra sticky
components/sections/Hero.tsx, About.tsx, PersonalProjects.tsx, ClientWork.tsx, Experience.tsx, Sites.tsx, Contact.tsx
components/ui/Card.tsx, Tag.tsx, Eyebrow.tsx   piccoli primitivi riusati
components/icons/BrandIcons.tsx   MailIcon, WhatsAppIcon, LinkedInIcon (§6)
components/ContactLink.tsx     'use client' solo per il posthog.capture al click
```

- Le sezioni sono **server component**. Client solo `ParticleField` e `ContactLink`.
- Niente librerie di animazione: l'hover delle card è CSS (`transition` su transform, box-shadow e border-color, `translateY(-3px)`).
- Ogni sezione è un `<section data-shape="…" id="…">`. Le sezioni senza id nella bozza usano `chi-sono` e `clienti`.
- Il contenuto è in un wrapper `relative z-[2]`, `padding-inline: clamp(20px, 5vw, 64px)`. Le colonne di testo sono larghe al massimo `620px`, allineate a sinistra.
- Altezze minime come nella bozza (`86vh`, `70vh`, `100vh`, `80vh`…). Il padding verticale delle sezioni lunghe è `56px`.
- Stili: Tailwind 4 con valori arbitrari che replicano 1:1 la bozza. Per i colori, crea in `globals.css` un blocco `@theme` con:
  - `--color-ink: #06111F`
  - `--color-text: #0E1A2B`
  - `--color-body: #3A4A5E`
  - `--color-muted: #5B6B7F`
  - `--color-faint: #7A8899`
  - `--color-line: #E3E8EF`
  - `--color-line-soft: #EEF1F5`
  - `--color-bg: #F6F7F9`
  - `--color-accent: #2F6FD0`
  - `--color-accent-2: #4C9BFF`
  - `--color-link: #1F5FC4`
  - `--color-link-hover: #0E3F8F`
  - `--color-tag-bg: #E8F0FC`
  - `--color-whatsapp: #25D366`
  - `--color-linkedin: #0A66C2`
- `body`: sfondo `#F6F7F9`, testo `#0E1A2B`, font body.
- **Nav**:
  - sticky in alto, `z-index 3`, sfondo `rgba(246,247,249,0.86)` con `backdrop-filter: blur(10px)` e bordo inferiore `#E3E8EF`;
  - logo quadrato 32px navy con "B" bianca e "A" `#4C9BFF`, seguito dal nome;
  - link: Progetti, Esperienza, Siti, Contatti;
  - sotto i 640px, se i link vanno a capo, va bene: lascia il `flex-wrap` della bozza;
  - aggiungi `scroll-margin-top: 80px` alle sezioni con id e `scroll-behavior: smooth` su `html`, disattivato con `prefers-reduced-motion`.
- Link esterni: `target="_blank" rel="noopener"`, con "↗" a seguire come nella bozza.

## 5. Sfondo a particelle — `components/ParticleField.tsx`

Porta **identico** l'algoritmo della bozza (`sampleShape`, `initParts`, `draw`), con queste differenze obbligate dal fatto che ora si scorre la pagina e non un div:

1. **Canvas**: `position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0`, con `aria-hidden="true"`.
2. **Sezione attiva**:
   - ad ogni `scroll` (listener `passive`, con throttling via `requestAnimationFrame`) leggi le `section[data-shape]` del documento;
   - la sezione attiva è l'ultima per cui `getBoundingClientRect().top <= window.innerHeight * 0.5`;
   - i nomi delle forme si leggono da `data-shape`, una volta sola al mount.
3. **Puntatore**:
   - `pointermove` su `window` (passive); usa `clientX`/`clientY`, che sono già nelle coordinate del canvas fisso;
   - `pointerleave` sul documento e `blur`, oppure `pointerout` con `relatedTarget === null`, riportano il puntatore a `-9999`;
   - su touch non serve nulla di speciale: `pointermove` arriva lo stesso durante il trascinamento.
4. **Numero di particelle**: `width < 720 ? 1300 : 4200`. Raggio `1.2 + Math.random() * 2.6`.
5. **Parametri invariati rispetto alla bozza**:
   - mobile se `w < 900`;
   - `boxW` e `cx`: `w` e `w/2` su mobile, `w*0.56` e `w*0.7` su desktop;
   - `cy`: `h*0.55` su mobile, `h*0.52` su desktop;
   - `alpha`: 0.28 su mobile, 0.9 su desktop;
   - i tre colori;
   - molla `0.018`, attrito `0.86`, repulsione `12000` e `2.2`;
   - oscillazione `sin/cos` di ampiezza 1.2;
   - campionamento ogni 2px su un canvas 640×360, indici con `(i * 7919) % pts.length`.
6. **Resize** (`resize` con debounce di 150 ms):
   - se il nuovo `w` passa la soglia dei 720px rispetto a prima, svuota la cache delle forme e rifai `initParts()`;
   - altrimenti basta che `draw` ridimensioni il canvas, come già fa.
7. **Risparmio**: con `document.visibilityState === 'hidden'` ferma il loop; riprendilo al ritorno. Su unmount: `cancelAnimationFrame` e rimozione di tutti i listener.
8. **Reduced motion** (`matchMedia('(prefers-reduced-motion: reduce)')`): niente loop continuo. Disegna le particelle già in posizione (come fa la bozza con `this.reduced`) **solo quando cambia la sezione attiva o la dimensione**. Niente oscillazione: in questo caso togli i termini `sin/cos`.
9. **Start**: aspetta il font (§2), poi `initParts()` e il loop. Il canvas resta vuoto fino a quel momento: va bene.
10. **Codice**: TypeScript pulito, niente `any`. Tieni lo stato in `useRef` (niente `useState` per i dati per-frame) e metti tutto in un solo `useEffect`.

## 6. Contatti con icone reali

Una card bianca unica:

- `border: 1px solid #E3E8EF`, `border-radius: 18px`, `overflow: hidden`, `box-shadow: 0 8px 28px rgba(14,26,43,0.06)`.
- Tre righe `<a>` `flex`, `gap 16px`, `padding 18px 20px`, separate da `border-top: 1px solid #EEF1F5`.
- In ogni riga:
  - un tile icona 44×44, `border-radius: 12px`, con l'icona bianca da 22px;
  - il blocco testo: etichetta a 13px `#5B6B7F`, sotto il valore a 15px semibold, con ellissi se troppo lungo;
  - un chevron "›" `#9AA7B6` a 18px.
- Hover: sfondo della riga `#F9FAFC`, transizione di 0.15s.
- Focus visibile: `outline: 2px solid #2F6FD0; outline-offset: -2px`.

| Riga | Tile | Etichetta | Valore | href |
|---|---|---|---|---|
| Email | `#06111F` | Email | indirizzo `CONTACT.email` | `mailto:` |
| WhatsApp | `#25D366` | WhatsApp | Scrivimi un messaggio | `CONTACT.whatsappUrl` (`target=_blank`) |
| LinkedIn | `#0A66C2` | LinkedIn | Profilo professionale | `CONTACT.linkedinUrl` (`target=_blank`) |

**Icone reali**: usa questi SVG esatti in `components/icons/BrandIcons.tsx`, ognuno come componente con `aria-hidden="true"`, `width`/`height` 22 e `viewBox="0 0 24 24"`. Non disegnare icone tue.

- **Mail**: icona Lucide `mail` (licenza ISC). Usa `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`, colore bianco.
  ```
  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
  <rect x="2" y="4" width="20" height="16" rx="2" />
  ```
- **WhatsApp**: Simple Icons (CC0), riempito con `fill="currentColor"`, bianco.
  ```
  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  ```
- **LinkedIn**: logo ufficiale (path di Simple Icons 11), riempito con `fill="currentColor"`, bianco. Sul tile blu deve apparire come il classico quadratino bianco con "in" in trasparenza.
  ```
  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  ```
  Per LinkedIn usa un'icona da 20px invece di 22, perché è un quadrato pieno e otticamente pesa di più.

In un commento in cima al file metti l'origine e la licenza di ogni icona.

**Analytics**: `ContactLink` chiama `posthog.capture('contact_click', { channel: 'email' | 'whatsapp' | 'linkedin' })` al click. Non toccare la configurazione di `PostHogProvider`: niente cookie e niente autocapture.

## 7. Metadata, SEO, privacy

- **`app/layout.tsx`**:
  - `lang="it"`.
  - Title default "Alessio Bernardini — Full Stack Developer".
  - Description: "Full Stack Developer ad Ascoli Piceno. Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso."
  - Tieni `metadataBase`, il canonical, OpenGraph e Twitter `summary_large_image` con og:image assoluta.
  - Togli dalle keywords quelle sui servizi in vendita ("freelance developer P.IVA" ecc.), lasciando poche keyword neutre.
  - Aggiungi `themeColor: '#F6F7F9'` nel viewport.
- **`StructuredData.tsx`**: lo script `verify-seo` richiede `Person` e `ProfessionalService`, quindi tienili entrambi.
  - `Person`: email `CONTACT.email` da `lib/content`, `sameAs` LinkedIn e GitHub, `jobTitle` "Full Stack Developer", `worksFor` CambiaVerso.
  - `ProfessionalService`: togli il catalogo dei servizi e le offerte; lascia nome, url, `areaServed` Italia, `vatID`.
- **`public/llms.txt`**: riscrivilo in breve con lo stesso contenuto del sito: chi è, progetti Zero (con l'MCP), Vinifera, esperienza, siti, contatti. Niente "Servizi" o prezzi.
- **OG image**: aggiorna `scripts/generate-og-image.mjs` con lo stile nuovo.
  - Sfondo `#F6F7F9`, nome "Alessio Bernardini" navy, sotto "Full Stack Developer · Ascoli Piceno" in `#2F6FD0`.
  - A destra un campo di puntini blu che forma "AB": campiona il testo come fa il canvas, oppure disegna dei punti su una griglia dentro la sagoma.
  - Il font si può caricare dai file `@fontsource` in `node_modules`.
  - Lancia `npm run generate:og` e committa il png.
- **`app/privacy/page.tsx`**: aggiornala al sito nuovo.
  - Togli le parti su form di contatto, lead, CRM e prenotazioni Cal.
  - Restano: titolare (Alessio Bernardini, P.IVA, email `CONTACT.email`), statistiche anonime PostHog EU senza cookie, hosting Firebase (Google, log tecnici), font locali senza chiamate a terzi, link esterni (WhatsApp/LinkedIn hanno la loro informativa), diritti dell'interessato e Garante.
  - Aggiorna la data in testa a oggi (`27 novembre 2026`).
  - Lo stile tipografico mantienilo, ma con i colori nuovi.
- **`app/sitemap.ts`**: deve contenere `/` e `/privacy/`.

## 8. Accessibilità e qualità

- Un solo `h1`. Le sezioni hanno `h2`, le card `h3`, come nella bozza. L'eyebrow è un `<p>`.
- Contrasto: il testo su `#F6F7F9` non va sotto `#5B6B7F` per il corpo. `#7A8899` solo per meta e stack, non per frasi.
- Su mobile (< 900px) le particelle stanno dietro al testo con alpha 0.28: verifica che il testo resti leggibile. Il wrapper del contenuto non ha sfondo, le card sì (bianche).
- Niente `any`, niente `console.log`, niente codice morto.
- L'import alias `@/*` resta quello esistente.

## 9. Documentazione

- Riscrivi `site/CLAUDE.md` alla nuova realtà:
  - una pagina più `/privacy` e `/qr`;
  - solo italiano;
  - nessuna integrazione con il CRM;
  - contenuti in `lib/content.ts`;
  - `ParticleField` e come funziona `data-shape`;
  - font self-hosted;
  - eventi PostHog (`contact_click`);
  - comandi.
  
  Niente riferimenti a file cancellati.
- In `REBUILD.md` e `BRAINSTORM.md`, nella root, aggiungi in cima una riga: "Storico: superato dal redesign di novembre 2026 (`docs/specs/redesign-2026.md`)."

## 10. Verifica finale (obbligatoria prima di chiudere)

1. `cd site && npm ci && npm run lint && npm run build:check`: tutto verde.
2. `grep -rn "api/public\|translations\|useLanguage\|LeadForm\|CRM_API" site --include=*.ts* --include=*.mjs | grep -v node_modules` deve restituire vuoto.
3. Servi `site/out` con `npx serve site/out -l 4173` (in background) e controlla con Playwright o Chromium headless, se disponibile; altrimenti con `curl`.
   - Screenshot a 1440×900 e a 390×844 di: hero, progetti, contatti.
   - Salvali in `/home/claude/redesign-shots/`.
   - Guardali tu stesso con il tool Read e confrontali con la bozza.
   - Controlla che le particelle si vedano e formino la sigla giusta (scrolla in modo che ogni sezione sia a metà viewport e aspetta 2 s prima di ogni screenshot).
4. In fondo a questo file aggiungi `## Esiti`: cosa hai fatto per fase, cosa hai dovuto adattare e perché, eventuali dubbi. Commit.

Non fare push e non toccare `firebase.json` né `.github/`.

## Esiti

Eseguito il 27 novembre 2026 sul branch `redesign-2026`, un commit per fase (la fase 8, accessibilità, è stata applicata nelle fasi 4-6 e verificata con gli screenshot: nessun commit a sé).

- **Fase 1**: eliminati i file elencati, `motion` disinstallato (`app/qr` non lo usava), svg di scaffolding rimossi (nessun riferimento). `.env.example` non esiste nel repo: niente da togliere.
- **Fase 2**: tre pacchetti `@fontsource-variable`, import in `layout.tsx`, variabili `--font-*` in `globals.css`.
- **Fase 3**: `lib/content.ts` riscritto, un solo set di costanti tipizzate. Aggiunti `NAV_LINKS` e un `id: 'top'` sull'hero (per il link del logo).
- **Fase 4**: tema `@theme`, Nav, primitivi `Card/Tag/Eyebrow/ExternalLink`, sezioni server. Hover delle card solo CSS.
- **Fase 5**: `ParticleField` come da §5 (stato in `useRef`, un solo `useEffect`).
- **Fase 6**: contatti con SVG reali (Lucide mail, Simple Icons WhatsApp e LinkedIn), `ContactLink` con `contact_click`. Il footer sta dentro la sezione contatti, come nella bozza.
- **Fase 7**: metadata, JSON-LD, `llms.txt`, privacy (27 novembre 2026), OG image rigenerata (font da `@fontsource`, "AB" campionato con seme fisso). Sitemap già corretta.
- **Fase 9**: `site/CLAUDE.md` riscritto, riga "Storico" in `REBUILD.md` e `BRAINSTORM.md`.
- **Fase 10**: `npm run lint` e `npm run build:check` verdi; il grep di controllo restituisce vuoto. Screenshot (Chrome di sistema con Playwright Python) in `/home/claude/redesign-shots/`, nessun errore in console.

### Adattamenti e dubbi

- I campi `y` iniziali delle particelle usano `innerHeight` invece del `900` fisso della bozza.
- Nella bozza i link esterni non avevano `target`; qui, come da §4, hanno `target="_blank" rel="noopener"`.
- Nel JSON-LD `Person` ho tolto `image` (puntava a `photo.png`, inesistente) e `telephone`; in `ProfessionalService` niente `priceRange`, `contactPoint` e descrizione dei servizi.
- Da confermare con Alessio: l'email `alessiobernardinidev@gmail.com` (il vecchio sito usava `alebernardini95@gmail.com`) e il dominio `zerofitness.app`.
- Su desktop, nella sezione "Zero" le card (colonna da 620px) coprono in parte la parola ZERO; succede anche nella bozza, dove forma e colonna hanno le stesse proporzioni. Su mobile le particelle (alpha 0.28) stanno dietro alle card bianche e si vedono solo negli spazi tra i blocchi: è il comportamento previsto dalla specifica, ma su alcune sezioni (progetti, contatti) la forma è quasi invisibile.
- Non verificati: modalità `prefers-reduced-motion` e ripresa dopo scheda nascosta (implementate, non provate nel browser).

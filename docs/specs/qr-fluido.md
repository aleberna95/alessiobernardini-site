# /qr più fluido ("stile Disney") — specifica di esecuzione

> Per l'esecutore (Sonnet). Lavora sul branch `main` (è già allineato), un commit in italiano, **non fare push**.
> Leggi prima `site/app/qr/QrReveal.tsx`, `site/lib/particles.ts` e `docs/specs/qr-particelle.md` (con i suoi Esiti).

## Problema

Alessio ha visto /qr dal vivo: gli piace molto, ma è **troppo veloce** e l'effetto si perde. Vuole un movimento più morbido e "acquoso", da animazione Disney, e accetta che duri di più.

Il motivo è tecnico. La fisica a molla attuale (`SPRING 0.045`, `FRICTION 0.82`) porta tutte le particelle a destinazione insieme in circa 400 ms, con traiettorie dritte. Il risultato è un movimento meccanico.

## Soluzione: tween per particella, non più molla, nelle transizioni

Ogni particella, in ogni transizione, fa un **tween**:

- da dove si trova
- a un target
- con un **ritardo suo** (stagger)
- lungo una **curva**
- con un **easing** che ha anticipazione e assestamento.

La fisica a molla resta **solo** per la repulsione del puntatore, come offset che si somma alla posizione del tween e torna a zero da solo.

### Nuova timeline (costanti in cima al file, con commento)

```ts
const FORM_AT = 0          // sparse → QR
const FORM_STAGGER = 900   // ritardo massimo tra la prima e l'ultima particella
const FORM_DUR = 1600      // durata del volo di ciascuna particella
const SCAN_AT = 2700       // inizio della linea di scansione (il QR è fermo)
const SCAN_DUR = 1100
const MORPH_AT = 4000      // QR → AB
const MORPH_STAGGER = 700
const MORPH_DUR = 1500
const REDIRECT_AT = 6600   // AB resta visibile ~400 ms, poi la home
```

Durata totale: circa 6,6 s. Resta `salta →` e resta il reduced motion (QR fermo e redirect a 350 ms). Il timeout di riserva del font va spostato su `MORPH_AT + 300`.

### Stato per particella

Ogni particella ha:

- `from {x,y}`, `to {x,y}`
- `ctrl {x,y}`: punto di controllo della curva
- `delay`, `dur`
- `offX`, `offY`, `offVx`, `offVy`: offset del puntatore.

All'inizio di ogni transizione:

- **from** = posizione attuale disegnata (tween + offset, così non ci sono salti).
- **to** = il nuovo target.
- **delay**:
  - **Formazione**: onda che parte dal centro del QR. `delay = (distanza del target dal centro del QR / distanza massima) * FORM_STAGGER`, più un rumore casuale di ±80 ms. Il QR "sboccia" dal centro verso i bordi.
  - **Morph**: onda da sinistra a destra. `delay = (to.x - minX) / (maxX - minX) * MORPH_STAGGER` (± 60 ms). La "A" si forma prima della "B", come una pennellata.
- **dur**: la durata base × un fattore casuale tra 0.85 e 1.15.
- **ctrl**: il punto medio tra from e to, spostato in perpendicolare di `±(0.18…0.35) × distanza`. Il verso dello spostamento è lo stesso per tutte le particelle (curvano tutte nello stesso senso): l'effetto è un vortice fluido, come acqua che gira. Nella formazione il verso è orario, nel morph antiorario.

### Posizione e easing

- La posizione si calcola con una **Bézier quadratica** `B(t) = (1-t)²·from + 2(1-t)t·ctrl + t²·to`.
- `t = ease(clamp((now - start - delay) / dur, 0, 1))`.
- **Easing "acquoso"**: `easeOutBack` morbido, con un piccolo superamento della destinazione e ritorno. Formula: `1 + c3·(x-1)³ + c1·(x-1)²`, con `c1 = 1.2`, `c3 = c1 + 1`.
- Per la partenza, componi l'easing con un `easeInSine` sul primo 15% del tempo, che fa da anticipazione:
  - Il modo semplice è `t' = x < 0.15 ? easeInSine(x/0.15)*0.15 : x`, e poi applichi `easeOutBack(t')`.
  - Lo scopo è che la particella esca piano, acceleri e arrivi superando appena la destinazione per poi tornare indietro.

### Vita mentre è ferma

- Quando il tween è finito, sulla posizione resta un'oscillazione lenta e morbida:
  - ampiezza 0.6 px sul QR, 1.2 px su AB;
  - frequenza bassa, `t*0.6`;
  - fase per particella.
- L'oscillazione **cresce gradualmente** da 0 al valore pieno in 400 ms dopo l'arrivo, così non scatta.

### Dimensione: "squash and stretch"

- Durante il volo, il raggio disegnato aumenta del 25% a metà percorso e torna normale all'arrivo: `r * (1 + 0.25·sin(π·tLin))`, dove `tLin` è il tempo lineare, non quello con easing.
- È un tocco da cartone animato, poco costoso: va bene anche su mobile.

### Puntatore

- Offset separato che usa la vecchia fisica, cioè la repulsione attuale applicata a `offVx` e `offVy`. In più c'è una molla di ritorno verso zero (`0.06`) e l'attrito `0.86`.
- Posizione disegnata = posizione del tween + offset.

### Linea di scansione

- Durata `SCAN_DUR`, easing `easeInOutSine`, più lenta.
- Le particelle vicine alla linea si accendono di `#4C9BFF`. Il colore sfuma in **250 ms** invece di cambiare di colpo: si può fare con un valore `glow` per particella che decade nel tempo, e se `glow > 0` si disegna anche un secondo cerchio `#4C9BFF` con alpha uguale a `glow`.
- I finder (i tre quadrati agli angoli) **non** si accendono, così il QR resta riconoscibile (problema segnalato negli Esiti precedenti).

### Colori nel morph

- Le particelle dei finder passano dal navy al colore casuale del sito con una dissolvenza: disegna i due colori con alpha incrociata.
- La dissolvenza segue lo stesso `t` del tween di quella particella.

### Prestazioni

- Precalcola tutto all'inizio di ogni transizione. Nel ciclo di disegno solo aritmetica, niente allocazioni.
- 2600 particelle su desktop e 1300 su mobile vanno bene.
- Usa `performance.now()` per il tempo; non contare i frame.

## Verifica

1. `cd site && npm run lint && npm run build:check`: devono passare.
2. Servi `site/out` e fai gli screenshot con Playwright + `/usr/bin/google-chrome` a 390×844 e 1440×900, ai tempi 400, 1000, 1800, 3300, 4600, 5300 e 6200 ms. Salvali in `/home/claude/redesign-shots/qrf-{mobile,desktop}-{ms}.png`.
   - Guarda almeno le 7 immagini mobile e verifica:
     - a 400 ms le particelle sono in volo su traiettorie curve, con il centro del QR già formato e i bordi no;
     - a 1800 ms il QR è completo;
     - a 3300 ms si vede la scansione, con i finder ancora navy;
     - a 4600 ms la "A" è formata e la "B" no;
     - a 6200 ms "AB" è completo.
   - Controlla che l'URL diventi `/` dopo circa 6,6 s.
3. Aggiorna `## Esiti` in fondo a questo file e la riga su `/qr` in `site/CLAUDE.md` (durata circa 6,6 s, tween curvi).
4. Un commit in italiano che termina con:
   ```
   Co-Authored-By: Claude Sonnet <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_01YZ4BjsLWd6e2ojiQPM5T8u
   ```

Rispondi con: il commit, l'esito delle verifiche, i percorsi degli screenshot, eventuali scostamenti.

## Esiti

Eseguito il 27 novembre 2026 sul branch `main`, un commit (nessun push).

- `QrReveal.tsx`: tween per particella (Bézier quadratica, easeOutBack con anticipazione, ritardo a onda dal centro nella formazione e da sinistra nel morph, vortice orario/antiorario), squash and stretch, oscillazione da ferma con rampa di 400 ms, glow della scansione con dissolvenza di 250 ms (finder esclusi), dissolvenza navy → colore del sito sui finder nel morph. La molla resta solo come offset del puntatore. Stato per particella in `Float32Array`, nessuna allocazione nel ciclo di disegno (solo all'inizio delle transizioni).
- `npm run lint` e `npm run build:check` verdi. Redirect a `/` misurato a circa 6,7 s dal load. Nessun errore in console.
- Screenshot in `/home/claude/redesign-shots/qrf-{mobile,desktop}-{400,1000,1800,3300,4600,5300,6200}.png`.

### Scostamenti

- A 400 ms le particelle sono ancora nella fase di anticipazione (easing lento nel primo 15%): sono sparse su tutto lo schermo e il centro non è ancora formato; a 1000 ms il nucleo centrale è già raccolto e i bordi no.
- Il morph parte appena `MORPH_AT` è passato e "AB" è campionato; il campionamento avviene appena il font è pronto (fallback `MORPH_AT + 300`).
- Non verificati nel browser: `prefers-reduced-motion` e la repulsione col touch.

# IKEA o Death Metal (Offline Live Edition)

Ricreazione in italiano del celebre quiz **IKEA or Death**, progettata per essere giocata **dal vivo per alzata di mano** su proiettore, TV, laptop o telefono — **totalmente offline** e senza alcuna dipendenza esterna.

## Gioca online (e installala offline)

- **URL GitHub Pages:** `https://clashofapps.github.io/games/IkeaOrDeathMetal/`
- **Hub Games:** `https://clashofapps.github.io/games/`
- Una volta aperta la pagina una prima volta, il **Service Worker** (`sw.js`) salva tutto in cache locale: funziona anche in modalità aereo o senza Wi-Fi.
- Su Chrome, Edge o Safari puoi anche installarla come **app PWA** nella schermata home.

## Uso 100% locale senza server

Scarica i file del repository e apri direttamente [`index.html`](./index.html) con qualsiasi browser moderno: non serve Node.js, non serve un server locale, non serve connessione a Internet.

- Zero font esterni o CDN
- Zero immagini esterne (solo SVG inline)
- Audio **reale** in MP3 con licenza Creative Commons salvato localmente in `audio/` (zero dipendenze esterne, zero 8-bit!):
  - **Sottofondo Café/Showroom**: *BossaBossa* (piano, basso, batteria, chitarra) — si abbassa dolcemente sul jingle IKEA e si taglia di netto sulle rivelazioni Death Metal
  - **Reveal Death Metal e intrusioni casuali ogni 45–120 secondi**: 11 spezzoni veri ad alta energia estratti da brani death/thrash reali (testabili subito col tasto `J`)
- Database verificato con **34 prodotti IKEA reali** (inclusi tutti i mobili citati in *Valhalleluja* dei **Nanowar of Steel**: `BEDDINGE`, `KIVIK`, `VITTSJÖ`, `KNOPPARP`, `BESTÅ`, `SLATTUM`, con easter egg dedicato nella scheda di rivelazione!) e **34 band Death/Black/Extreme Metal reali**, scelte tra nomi poco noti e bizzarri (senza band troppo famose o inglesismi come *Enslaved*)

## Modalità "Alzata di mano"

1. Scegli numero di parole (`10`, `16`, `20`, `30`, `68`), difficoltà (`Mista`, `Classica`, `Difficile`), modalità (`Alzata di mano` o `Quiz rapido`) e stile tipografico (`Pulito` o `Brutal SVG` per rendere tutte le parole altrettanto minacciose).
2. Proietta la parola e chiedi al pubblico di alzare la mano.
3. Puoi:
   - Cliccare **IKEA** / **DEATH METAL** (o premere `←` / `→`) in base alla maggioranza della sala;
   - Aprire il **Contatore mani** (`M`) per segnare le alzate esatte (es. `14 vs 10`) e mostrare le percentuali nella rivelazione;
   - Premere `Spazio` (**Rivela senza voto**) per la rivelazione pura da show, e segnare poi rapidamente se la sala ha indovinato (`C`) o sbagliato (`X`).

## Scorciatoie da tastiera

| Tasto | Azione |
| --- | --- |
| `←` / `A` / `1` | Voto maggioranza **IKEA** |
| `→` / `D` / `2` | Voto maggioranza **Death Metal** |
| `Spazio` / `Invio` | Rivela senza voto / Prossima parola |
| `C` / `X` | Segna la sala OK / KO dopo la rivelazione neutra |
| `M` | Mostra o nascondi il contatore mani |
| `T` | Avvia o ferma il timer da 10 secondi |
| `G` | Alterna font **Pulito** e **Brutal SVG** |
| `B` | Schermo nero suspense |
| `R` | Riascolta il jingle IKEA o il riff Death Metal |
| `L` | IKEA Café Jazz & ambience ON / OFF |
| `J` | Testa subito un'intrusione death/thrash a sorpresa |
| `S` | Audio generale ON / OFF |
| `F` | Schermo intero |
| `?` | Apri la legenda scorciatoie |

## Crediti audio (Creative Commons)

Tutti i file MP3 sono inclusi localmente in `audio/` con licenze che consentono la ridistribuzione con attribuzione:

- **`audio/cafe-jazz.mp3`** — *"BossaBossa"*, Kevin MacLeod (`incompetech.com`). Licenza [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
- **`audio/metal-demolition.mp3`** — *"Demolition of Metal and Stone"* (Axhom), David Fau Casquel (`archive.org/details/FreeMetalSongs`). Licenza [Creative Commons: By Attribution 3.0](https://creativecommons.org/licenses/by/3.0/).
- **`audio/metal-styles.mp3`** — *"Mixed Metal Styles"*, David Fau Casquel (`archive.org/details/FreeMetalSongs`). Licenza [Creative Commons: By Attribution 3.0](https://creativecommons.org/licenses/by/3.0/).

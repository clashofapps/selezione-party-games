# VERA o FAKE — News Quiz (Offline Live Edition)

Quiz dal vivo per **alzata di mano**, ispirato allo stile e al ritmo di **IKEA o Death Metal**: stesso palco neo-brutalista, stessa energia da show su proiettore o TV, **100% offline** e senza dipendenze esterne. Indovinate se il titolo è una **notizia vera verificata** o una **fake news** (pesci d'aprile storici, beffe celebri e bufale satiriche).

## Gioca online (e installala offline)

- **URL GitHub Pages:** `https://clashofapps.github.io/FakeOrTrueNews/`
- **Indice Party Games:** `https://clashofapps.github.io/selezione-party-games/`
- Una volta aperta la pagina una prima volta, il **Service Worker** (`sw.js`) salva tutto in cache locale: funziona anche in modalità aereo o senza Wi-Fi.
- Su Chrome, Edge o Safari puoi anche installarla come **app PWA** nella schermata home.

## Uso 100% locale senza server

Apri direttamente [`index.html`](./index.html) con qualsiasi browser moderno: non serve Node.js, non serve un server locale, non serve connessione a Internet.

- Zero font esterni o CDN
- Zero immagini esterne (solo SVG inline)
- **Service Worker** (`sw.js`) + **manifest PWA** per funzionare offline anche su Chrome, Edge e Safari una volta caricato via HTTP/HTTPS
- **Audio curato senza suoni 8-bit**:
  - Sottofondo lounge **Jazz da Edicola**: *BossaBossa* (MP3 locale CC BY 4.0) — si abbassa dolcemente sul jingle **VERA** e si taglia di netto sull'allarme **FAKE**
  - **5 stinger drammatici Web Audio** (ottoni synth "Ultim'ora", sirena red-alert, tape-stop + buzzer, boom tabloid, accordo cospirazione) per i reveal **FAKE NEWS** e le intrusioni casuali a sorpresa ogni 45–120 secondi (testabili subito col tasto `J`)
- Database bilanciato con **34 news vere verificate** e **34 fake news** (pesci d'aprile e beffe storiche documentate + bufale satiriche originali, sempre etichettate nella scheda di rivelazione).

## Modalità "Alzata di mano"

1. Scegli numero di notizie (`10`, `16`, `20`, `30`, `68`), difficoltà (`Mista`, `Classica`, `Difficile`), modalità (`Alzata di mano` o `Quiz rapido`) e stile titolo (`Pulito` o `Tabloid!` per urlare tutti i titoli come un'ultim'ora sensazionalistica).
2. Proietta il titolo e chiedi al pubblico di alzare la mano.
3. Puoi cliccare **VERA** / **FAKE NEWS** (o premere `←` / `→`), aprire il **Contatore mani** (`M`) per segnare le alzate esatte (es. `14 vs 10`), oppure premere `Spazio` (**Rivela senza voto**) e valutare poi rapidamente la sala (`C` / `X`).

## Scorciatoie da tastiera

| Tasto | Azione |
| --- | --- |
| `←` / `A` / `1` | Voto maggioranza **VERA** |
| `→` / `D` / `2` | Voto maggioranza **FAKE NEWS** |
| `Spazio` / `Invio` | Rivela senza voto / Prossima notizia |
| `C` / `X` | Segna la sala OK / KO dopo la rivelazione neutra |
| `M` | Mostra o nascondi il contatore mani |
| `T` | Avvia o ferma il timer da 10 secondi |
| `G` | Alterna stile **Pulito** e **Tabloid!** |
| `B` | Schermo nero suspense |
| `R` | Riascolta jingle VERA o stinger FAKE |
| `L` | Jazz da Edicola ON / OFF |
| `J` | Testa subito un'intrusione **FLASH FAKE** a sorpresa |
| `S` | Audio generale ON / OFF |
| `F` | Schermo intero |
| `?` | Apri la legenda scorciatoie |

## Crediti audio (Creative Commons)

- **`audio/cafe-jazz.mp3`** — *"BossaBossa"*, Kevin MacLeod (`incompetech.com`). Licenza [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Stinger reveal, chime di verifica ed effetti UI** — Sintetizzati localmente via Web Audio API.

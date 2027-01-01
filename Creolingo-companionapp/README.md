# Creolingo — Companion App

Una web app leggera e pensata per il tavolo da gioco per accompagnare le partite di **Creolingo** (ed. Ghenos Games / *Gibberers*): avvii la partita, crei le parole della **Generazione 0** (con le 4 obbligatorie *Sì, No, Io, Sapere*) e costruisci man mano il dizionario condiviso della tua tribù in ordine alfabetico.

## Funzionalità

- **Start partita rapido**: scegli nome della tribù (o genera un nome casuale) e modalità **Base (Gen 0–3)** oppure **Esperto (Gen 0–5)**.
- **Lobby con QR code e nickname**: ogni nuova stanza mostra un codice QR scansionabile dagli smartphone. I giocatori entrano col proprio nickname e restano visibili in tempo reale con stato online/offline.
- **Capotribù automatico con failover**: il primo giocatore che scansiona il QR diventa il **Capotribù**, sceglie le parole della Generazione 0 dal proprio telefono e avvia la partita. Se perde la connessione (o esce), il ruolo passa automaticamente al giocatore successivo online con avviso su tutti gli schermi.
- **Gestione turni ed ere (carte offline)**: durante la partita l'app indica a chi tocca pescare la carta e l'era/generazione corrente; scegliete liberamente il mazzo fisico e aggiungete parole in caso di vittoria o bonus (anche con **Salva e passa turno**).
- **Stanze recenti e fallback locale**: tutto resta comunque salvato in locale nel browser (`localStorage`), con elenco delle stanze recenti e possibilità di caricare online in un clic una partita iniziata offline.
- **Setup Generazione 0**: avanzamento `x / 18` parole di base e scorciatoie rapide per le 4 parole obbligatorie (**Sì, No, Io, Sapere**).
- **Dizionario vivo**: aggiungi parole al volo mentre giocate, con avviso automatico se inventate una pronuncia già esistente, categoria opzionale e note (accento, gesto, etimologia).
- **Consultazione veloce**: ricerca istantanea, filtro per generazione, ordinamento per **pronuncia**, **significato**, **più recenti** o **generazione**, e indice rapido **A–Z**.
- **Vista grande da tavolo**: tocca una parola per mostrarla grande agli altri giocatori, modificarla o eliminarla.
- **Backup**: esportazione/importazione `.json` e copia testuale del dizionario.

## Sviluppo locale

Richiede **Node.js 20+**.

```bash
npm install
npm run dev
```

### Abilitare la sincronizzazione cloud (Supabase) in locale

1. Copia `.env.example` in `.env.local` (file ignorato da Git).
2. Inserisci `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (la **publishable / anon key**, mai la secret key né la password del database).
3. Esegui [`supabase/schema.sql`](supabase/schema.sql) nello SQL Editor del tuo progetto Supabase per creare le tabelle `games` e `words`, i trigger, le policy RLS e la pubblicazione Realtime.

> **Nota sicurezza**: le stanze usano un modello collaborativo senza login basato su codice stanza di 6 caratteri (chi ha il codice/link può leggere e modificare le parole di quella stanza). Se in futuro vorrete stanze private, si può aggiungere Supabase Auth restringendo le policy RLS.

Altre utili verifiche prima di fare push:

```bash
npm run build
npm run preview
```

## Collaborare su GitHub

1. Il proprietario del repository può aggiungere il collaboratore da:
   **Settings → Collaborators → Add people**.
2. Ogni modifica conviene farla su un branch dedicato e aprire una Pull Request verso `main`:

```bash
git checkout -b feat/descrizione-breve
# ... modifiche ...
git add .
git commit -m "Aggiunge ..."
git push -u origin feat/descrizione-breve
```

## Pubblicazione su GitHub Pages

Questa app fa parte del monorepo [`clashofapps/games`](https://github.com/clashofapps/games) e viene compilata/pubblicata dal workflow root [`../.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) insieme a `base: './'` in [`vite.config.ts`](vite.config.ts).

1. Su GitHub (repo `clashofapps/games`) vai in **Settings → Pages** e verifica che sotto **Build and deployment → Source** sia selezionato **GitHub Actions**.
2. In **Settings → Secrets and variables → Actions → Variables**, imposta `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (pubbliche).
3. Ogni push su `main` compilerà e pubblicherà automaticamente l'app su `https://clashofapps.github.io/games/Creolingo-companionapp/`.

> **Nota**: sui profili GitHub gratuiti, GitHub Pages richiede che il repository sia **pubblico**.

## Struttura del progetto

```text
src/
  types.ts                    # Tipi principali (GameState, WordEntry, SyncStatus, ...)
  constants.ts                # Generazioni, parole obbligatorie Gen 0, categorie
  utils.ts                    # Ricerca, ordinamento, raggruppamento A-Z, duplicati
  storage.ts                  # localStorage, stanze recenti, export/import JSON e testo
  supabase.ts                 # Client Supabase, CRUD stanze/parole e Realtime
  components/
    StartScreen.tsx           # Schermata iniziale / crea o entra in stanza
    GameHeader.tsx            # Barra superiore con stato sync e stepper generazione
    GenZeroBanner.tsx         # Checklist delle 18 parole base di Gen 0
    WordModal.tsx             # Modale aggiunta / modifica parola
    WordDetailModal.tsx       # Vista ingrandita da tavolo della parola
    DataModal.tsx             # Condivisione stanza, copia, esporta, importa e uscita
    HelpModal.tsx             # Promemoria rapido regole e scorciatoie
  App.tsx                     # Stato principale, sync ottimistico e orchestrazione
  index.css                   # Stili e palette editoriale responsive
supabase/
  schema.sql                  # Schema Postgres, trigger, RLS e Realtime
```

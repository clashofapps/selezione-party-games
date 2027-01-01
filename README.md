# PizzArcade Games

Monorepo centrale dei **Party Games** dal vivo per alzata di mano e delle **Companion Apps** da tavolo di **PizzArcade**.

- **URL Hub:** `https://games.pizzarcade.it/`
- **Ancore sezioni:** `#party-games` · `#companion-apps`

## Party Games

1. **[IKEA o Death Metal](https://games.pizzarcade.it/IkeaOrDeathMetal/)** — *Quiz dal vivo offline*: mobile svedese o band death/black metal reale? ([cartella](./IkeaOrDeathMetal/))
2. **[VERA o FAKE](https://games.pizzarcade.it/FakeOrTrueNews/)** — *Quiz dal vivo offline*: notizia vera verificata o fake news? ([cartella](./FakeOrTrueNews/))

## Companion Apps

3. **[Creolingo Companion](https://games.pizzarcade.it/Creolingo-companionapp/)** — *Companion app da tavolo*: lobby con QR code, gestione turni e dizionario condiviso della tribù. ([cartella](./Creolingo-companionapp/))

## Struttura del monorepo

Questo repository usa **un unico `.git` nella root**. Ogni nuovo gioco o companion app va aggiunto in una **nuova sottocartella top-level**, senza inizializzare altri repository Git annidati.

```text
.
├── .github/workflows/deploy.yml   # Build e deploy unificato su GitHub Pages
├── index.html                     # Hub (sezioni Party Games e Companion Apps)
├── styles.css, icon.svg, sw.js    # Asset e PWA dell'hub
├── IkeaOrDeathMetal/              # Party Game (statico + audio offline)
├── FakeOrTrueNews/                # Party Game (statico + audio offline)
└── Creolingo-companionapp/        # Companion App (Vite + React + TS + Supabase)
```

### Come aggiungere un nuovo progetto

1. Crea una nuova sottocartella (es. `NuovoGioco/`) dentro questa root, **senza** `git init`.
2. Aggiungi il passo di copia (o build, se usa Node/Vite) in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
3. Aggiungi una card in [`index.html`](./index.html) nella sezione `#party-games` oppure `#companion-apps` usando un link relativo (`./NuovoGioco/`).
4. Aggiorna `CACHE_NAME` in [`sw.js`](./sw.js) se modifichi i file dell'hub.
5. **Google Analytics (GA4), barra PizzArcade e SEO (`sitemap.xml` / `robots.txt`):** non serve fare nulla! Il workflow ([`.github/scripts/inject-ga4.mjs`](./.github/scripts/inject-ga4.mjs)) genera automaticamente al deploy `sitemap.xml`, `robots.txt`, il tag `G-LQ3ZVFC5WP` e la barra superiore `← PizzArcade · Games · Awards` per ogni `index.html` dentro `_site/`, lasciando i file sorgente puliti per l'uso offline locale.

## Caratteristiche dell'hub

- Zero dipendenze esterne (solo HTML, CSS, SVG inline e pochi byte di JS)
- Scorciatoie rapide da tastiera (`1`, `2`, `3`) per lanciare subito il gioco o l'app proiettata
- Deploy automatico su GitHub Pages ad ogni push su `main`

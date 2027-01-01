/* Database bilanciato: 34 notizie vere verificate + 34 fake news
 * (pesci d'aprile/beffe storiche documentate + bufale satiriche originali chiaramente etichettate).
 * Esportato su window.FOTN_DATA per funzionare anche aprendo index.html via file:// senza server.
 */
window.FOTN_DATA = {
  entries: [
    /* ===================== NEWS VERE — CLASSICA (17) ===================== */
    {
      headline: 'L’Australia dichiara guerra a 20.000 emù con l’esercito armato di mitragliatrici — e perde',
      type: 'true',
      difficulty: 'classic',
      category: 'STORIA',
      icon: 'shield',
      label: 'La Grande Guerra degli Emù',
      origin: 'Australia Occidentale · 1932',
      meta: 'VERIFICATA · ARCHIVIO STORICO',
      fact: 'Per salvare i campi di grano, il Ministero della Difesa inviò soldati con due mitragliatrici Lewis e 10.000 proiettili. Gli uccelli si sparsero a zig-zag e il Parlamento annullò la missione tra le risate dei giornali.',
      featured: true,
      bonusTag: 'STORICA!',
      bonusQuip: 'Davvero: gli emù vinsero la battaglia di posizione nel 1932 e costrinsero lo Stato a passare alle taglie.'
    },
    {
      headline: 'In Svizzera è illegale possedere un solo porcellino d’India perché soffrirebbe la solitudine',
      type: 'true',
      difficulty: 'classic',
      category: 'LEGGE',
      icon: 'heart',
      label: 'Tutela federale del benessere animale',
      origin: 'Svizzera · Legge federale',
      meta: 'ESISTONO PERSINO SERVIZI DI "NOLEGGIO COMPAGNO"',
      fact: 'La legge svizzera obbliga a tenere gli animali sociali almeno in coppia. Se una cavia muore, esistono davvero agenzie che noleggiano un "compagno temporaneo" finché il padrone non trova una soluzione.'
    },
    {
      headline: 'In Giappone coltivano angurie quadrate per incastrarle meglio nei frigoriferi',
      type: 'true',
      difficulty: 'classic',
      category: 'MONDO',
      icon: 'cube',
      label: 'Frutta di design da Zentsūji',
      origin: 'Giappone · Dagli anni ’70',
      meta: 'RACCOLTE ACERBE: PIÙ DECORO CHE MERENDA',
      fact: 'I contadini inseriscono le angurie giovani in stampi rigidi cubici di vetro o plastica. Costano centinaia di euro e vengono vendute soprattutto come oggetto regalo di lusso perché si raccolgono prima della maturazione.'
    },
    {
      headline: 'Un astronauta italiano si lamenta della mancanza di pizza e la NASA gliela manda sulla Stazione Spaziale',
      type: 'true',
      difficulty: 'classic',
      category: 'SPAZIO',
      icon: 'rocket',
      label: 'Il Pizza Party di Paolo Nespoli',
      origin: 'Stazione Spaziale Internazionale · 2017',
      meta: 'CONSEGNA VIA CARGO CYGNUS',
      fact: 'Durante un collegamento con la Terra, Paolo Nespoli confessò la sua nostalgia per la pizza. Sul volo cargo successivo arrivarono basi, salsa, formaggio e condimenti per una serata a gravità zero diventata virale.',
      featured: true,
      bonusTag: 'ORGOGLIO IT!',
      bonusQuip: 'Immaginate il fattorino spaziale: «Scusate il ritardo, c’era traffico in orbita bassa».'
    },
    {
      headline: 'L’animale nazionale ufficiale della Scozia è l’unicorno',
      type: 'true',
      difficulty: 'classic',
      category: 'CULTURA',
      icon: 'crown',
      label: 'Simbolo araldico scozzese',
      origin: 'Scozia · Dal XIV secolo',
      meta: 'INCATENATO CON CATENE D’ORO',
      fact: 'Nella mitologia celtica l’unicorno rappresentava purezza e forza indomabile. Per questo compare ancora oggi nello stemma reale britannico insieme al leone inglese, simbolicamente tenuto in catene.'
    },
    {
      headline: 'L’arte dei pizzaiuoli napoletani è ufficialmente patrimonio immateriale dell’UNESCO',
      type: 'true',
      difficulty: 'classic',
      category: 'CULTURA',
      icon: 'pizza',
      label: 'Riconoscimento mondiale a Napoli',
      origin: 'Italia / UNESCO · Dicembre 2017',
      meta: 'LISTA PATRIMONIO IMMATERIALE',
      fact: 'Non la ricetta singola, ma l’intera arte tradizionale del pizzaiuolo napoletano — impasti, gesti acrobatici e forno a legna — è entrata nel patrimonio dell’umanità.'
    },
    {
      headline: 'La baguette artigianale francese entra nella lista del patrimonio culturale dell’UNESCO',
      type: 'true',
      difficulty: 'classic',
      category: 'CIBO',
      icon: 'baguette',
      label: 'Saper fare e cultura del pane',
      origin: 'Francia / UNESCO · Novembre 2022',
      meta: 'PATRIMONIO DELL’UMANITÀ',
      fact: 'Dopo la pizza napoletana nel 2017, anche la tradizione artigianale e la cultura sociale della baguette francese hanno ottenuto il sigillo ufficiale dell’UNESCO.'
    },
    {
      headline: 'A Singapore sono vietate la vendita e l’importazione di gomme da masticare dal 1992',
      type: 'true',
      difficulty: 'classic',
      category: 'LEGGE',
      icon: 'ban',
      label: 'Stretta anti-vandalismo in metro',
      origin: 'Singapore · Gennaio 1992',
      meta: 'ECCEZIONE: GOMME TERAPEUTICHE',
      fact: 'Non è illegale masticarle, ma venderle o importarle costa caro. La legge nacque dopo che vandali bloccarono più volte i sensori automatici delle porte della nuova metropolitana con gomme usate.'
    },
    {
      headline: 'La Norvegia nomina cavaliere dell’esercito un pinguino reale residente in Scozia',
      type: 'true',
      difficulty: 'classic',
      category: 'MONDO',
      icon: 'medal',
      label: 'Sir Nils Olav allo zoo di Edimburgo',
      origin: 'Norvegia / Scozia · 2008',
      meta: 'PROMOSSO BRIGADIERE NEL 2016',
      fact: 'Mascotte ufficiale della Guardia Reale norvegese dal 1972, il pinguino reale Nils Olav riceve una promozione a ogni visita militare a Edimburgo, inclusa l’investitura a cavaliere nel 2008.'
    },
    {
      headline: 'In Finlandia un dirigente Nokia prende una multa da 116.000 euro per eccesso di velocità in moto',
      type: 'true',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'speed',
      label: 'Sistema "giorni-multa" scandinavo',
      origin: 'Finlandia · 2002',
      meta: 'SANZIONE LEGATA AL REDDITO',
      fact: 'In Finlandia le multe stradali più gravi sono calcolate in proporzione al reddito giornaliero del guidatore. Così Anssi Vanjoki dovette pagare l’equivalente di 116.000 euro (e altri milionari presero cifre simili).'
    },
    {
      headline: 'Un festival heavy metal tedesco costruisce un "birrodotto" sotterraneo lungo 7 chilometri',
      type: 'true',
      difficulty: 'classic',
      category: 'CULTURA',
      icon: 'beer',
      label: 'Conduttura birra a Wacken Open Air',
      origin: 'Germania · 2017',
      meta: 'ZERO CAMION SUL PRATO',
      fact: 'Per evitare che le autobotti distruggessero il fango durante i giorni di pioggia, gli organizzatori di Wacken posarono nel 2017 un condotto interrato da 7 km per pompare birra fresca direttamente alle spine.'
    },
    {
      headline: 'In Belgio esiste un museo intero dedicato esclusivamente alla storia delle patatine fritte',
      type: 'true',
      difficulty: 'classic',
      category: 'CIBO',
      icon: 'museum',
      label: 'Frietmuseum di Bruges',
      origin: 'Belgio · Bruges',
      meta: 'UNICO AL MONDO NEL SUO GENERE',
      fact: 'Ospitato in uno storico edificio medievale di Bruges, il Frietmuseum racconta secoli di patate, friggitrici d’epoca e segreti della doppia frittura belga (con degustazione finale).'
    },
    {
      headline: 'La Città del Vaticano organizza il proprio campionato ufficiale di calcio con Guardie Svizzere e dipendenti',
      type: 'true',
      difficulty: 'classic',
      category: 'SPORT',
      icon: 'trophy',
      label: 'Campionato vaticano e Clericus Cup',
      origin: 'Città del Vaticano · Tornei ufficiali',
      meta: 'SQUADRE DI MUSEI E POLIZIA',
      fact: 'Tra i confini del piccolo Stato esiste un vero campionato interno con tanto di coppa, affiancato negli anni dalla celebre Clericus Cup disputata da squadre di sacerdoti e seminaristi.'
    },
    {
      headline: 'In Sicilia il vulcano Etna soffia in cielo decine di anelli di vapore quasi perfettamente simmetrici',
      type: 'true',
      difficulty: 'classic',
      category: 'SCIENZA',
      icon: 'volcano',
      label: 'Anelli di vortice vulcanico',
      origin: 'Italia · Aprile 2024',
      meta: 'FENOMENO RARO E SPETTACOLARE',
      fact: 'Nell’aprile 2024 una nuova bocca sommitale dell’Etna ha prodotto per giorni perfetti cerchi bianchi nel cielo blu, generati da sbuffi regolari di vapore condensato nell’aria fredda.'
    },
    {
      headline: 'Il Regno Unito lancia un sondaggio per una nave polare e il pubblico vince scegliendo "Boaty McBoatface"',
      type: 'true',
      difficulty: 'classic',
      category: 'MONDO',
      icon: 'ship',
      label: 'Sondaggio NERC finito in meme',
      origin: 'Regno Unito · 2016',
      meta: 'NOME ASSEGNATO AL SOTTOMARINO',
      fact: 'Il governo preferì battezzare la grande nave da ricerca RRS Sir David Attenborough, ma per rispetto al voto popolare diede davvero il nome "Boaty McBoatface" al suo sommergibile giallo autonomo.'
    },
    {
      headline: 'In Italia un gatto ex randagio di nome Tommaso si ritrova un’eredità da 10 milioni di euro',
      type: 'true',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'paw',
      label: 'Il patrimonio della signora Assunta',
      origin: 'Italia · Dicembre 2011',
      meta: 'GESTITO TRAMITE CUSTODE / TRUST',
      fact: 'Non potendo la legge italiana intestare beni direttamente a un animale, la proprietà di immobili a Roma, Milano e in Calabria fu affidata a un’infermiera fidata con il vincolo di prendersi cura del gatto Tommaso.'
    },
    {
      headline: 'In Giappone una compagnia ferroviaria chiede ufficialmente scusa perché un treno è partito 20 secondi prima',
      type: 'true',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'train',
      label: 'Scuse solenni della Tsukuba Express',
      origin: 'Giappone · Novembre 2017',
      meta: 'PARTITO ALLE 9:44:20 INVECE DI 9:44:40',
      fact: 'Nonostante nessun passeggero avesse protestato, la società pubblicò un comunicato ufficiale esprimendo profondo rammarico per il "grave disagio" causato dai venti secondi d’anticipo.'
    },

    /* ===================== NEWS VERE — DIFFICILE (17) ===================== */
    {
      headline: 'Un comune calabrese firma un’ordinanza del sindaco che vieta ufficialmente ai cittadini di ammalarsi',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'stamp',
      label: 'Ordinanza provocatoria a Sellia',
      origin: 'Italia (Catanzaro) · Agosto 2015',
      meta: 'INCENTIVO AGLI SCREENING MEDICI',
      fact: 'Il sindaco Davide Zicchinella emanò il decreto satirico per spronare gli abitanti anziani a fare prevenzione nei nuovi ambulatori comunali e accendere i riflettori sullo spopolamento.',
      featured: true,
      bonusTag: 'INCREDIBILE!',
      bonusQuip: 'Se la sala ha urlato «FAKE!», è normale: eppure il testo è davvero stato firmato in municipio!'
    },
    {
      headline: 'Un paese in provincia di Caserta firma un’ordinanza che vieta ufficialmente di morire nel territorio comunale',
      type: 'true',
      difficulty: 'hard',
      category: 'LEGGE',
      icon: 'stamp',
      label: 'Il caso di Falciano del Massico',
      origin: 'Italia (Campania) · 2012',
      meta: 'POLEMICA SUL CIMITERO MANCANTE',
      fact: 'Dopo la divisione burocratica da un comune vicino, Falciano era rimasto senza cimitero. Il sindaco vietò simbolicamente di passare a miglior vita finché la pratica non fosse stata sbloccata.'
    },
    {
      headline: 'Centosettantuno soldati svizzeri si perdono nel buio e invadono per sbaglio il Liechtenstein',
      type: 'true',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'compass',
      label: 'L’invasione accidentale più educata',
      origin: 'Svizzera / Liechtenstein · 1° marzo 2007',
      meta: 'NESSUN COLPO SPARATO',
      fact: 'Durante un’esercitazione notturna col maltempo, la compagnia sconfinò per quasi due chilometri senza accorgersene. Se ne resero conto dopo, fecero dietrofront e chiamarono il Liechtenstein per chiedere scusa.'
    },
    {
      headline: 'In Canada una banda svuota la riserva strategica rubando quasi 3.000 tonnellate di sciroppo d’acero',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'vault',
      label: 'Il Grande Furto dello Sciroppo d’Acero',
      origin: 'Québec, Canada · 2012',
      meta: 'VALORE: ~18 MILIONI DI DOLLARI CAD',
      fact: 'Nel corso di mesi, i ladri sostituirono il contenuto di migliaia di barili custoditi nel deposito statale con semplice acqua. È una delle rapine più celebri e assurde della storia canadese.'
    },
    {
      headline: 'Un Primo Ministro australiano in carica va a nuotare in mare e scompare nel nulla per sempre',
      type: 'true',
      difficulty: 'hard',
      category: 'STORIA',
      icon: 'wave',
      label: 'La scomparsa di Harold Holt',
      origin: 'Victoria, Australia · Dicembre 1967',
      meta: 'CORPO MAI RITROVATO',
      fact: 'Trascinato probabilmente dalle forti correnti a Cheviot Beach, il premier Harold Holt svanì davanti agli amici. Nonostante una delle più grandi ricerche aeree e navali di sempre, non fu mai ritrovato.'
    },
    {
      headline: 'Un truffatore francese riesce a vendere la Torre Eiffel come ferro vecchio — e ci riprova un mese dopo',
      type: 'true',
      difficulty: 'hard',
      category: 'STORIA',
      icon: 'tower',
      label: 'La grande truffa di Victor Lustig',
      origin: 'Parigi, Francia · 1925',
      meta: 'PROBABILMENTE IL RAGGIRATO NON DENUNCIÒ',
      fact: 'Fingendosi funzionario ministeriale, Lustig convinse alcuni rottamai che la torre era troppo costosa da mantenere. Incassò denaro e tangenti da un acquirente e fuggì con la valigia piena.'
    },
    {
      headline: 'L’esercito polacco arruola ufficialmente un orso bruno bevitore di birra che trasporta munizioni a Montecassino',
      type: 'true',
      difficulty: 'hard',
      category: 'STORIA',
      icon: 'paw',
      label: 'Il soldato Wojtek',
      origin: 'Polonia / Italia · Seconda guerra mondiale',
      meta: 'CON MATRICOLA E PAGA MILITARE',
      fact: 'Adottato cucciolo dai soldati polacchi del II Corpo, Wojtek fu registrato come militare semplice per poter salire sulla nave diretta in Italia, dove aiutò davvero a spostare casse di proiettili d’artiglieria.'
    },
    {
      headline: 'In Spagna un dipendente pubblico non si presenta in ufficio per almeno 6 anni e lo scoprono per un premio fedeltà',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'clock',
      label: 'Il caso Joaquín García a Cadice',
      origin: 'Spagna · 2016',
      meta: 'PASSÒ IL TEMPO A STUDIARE SPINOZA',
      fact: 'A causa di un equivoco tra due uffici convinti che l’altro lo controllasse, nessuno si accorse della sua assenza finché il Comune non provò a consegnargli la targa per i 20 anni di servizio.'
    },
    {
      headline: 'Uno studente porta la Pepsi in tribunale per farsi consegnare un caccia militare da 32 milioni visto nello spot',
      type: 'true',
      difficulty: 'hard',
      category: 'LEGGE',
      icon: 'plane',
      label: 'La causa Leonard v. PepsiCo',
      origin: 'Stati Uniti · 1996',
      meta: '7.000.000 DI PUNTI PEPSI',
      fact: 'Lo spot prometteva scherzosamente un jet Harrier per 7 milioni di punti, ma il regolamento permetteva di comprare punti a 10 centesimi l’uno. John Leonard raccolse 700.000 dollari, ma il giudice gli diede torto.'
    },
    {
      headline: 'Un celebre paese vinicolo francese vieta per decreto ai dischi volanti di sorvolare o atterrare nei vigneti',
      type: 'true',
      difficulty: 'hard',
      category: 'LEGGE',
      icon: 'ufo',
      label: 'Ordinanza anti-UFO a Châteauneuf-du-Pape',
      origin: 'Francia · Ottobre 1954',
      meta: 'MAI ABROGATA PER TRADIZIONE',
      fact: 'In piena isteria da avvistamenti di "sigari volanti", il sindaco Lucien Jeune firmò un’ordinanza che disponeva il sequestro immediato di eventuali navicelle. Era una trovata pubblicitaria geniale per il vino locale.'
    },
    {
      headline: 'La polizia di Mumbai trattiene un piccione sotto custodia per 8 mesi sospettandolo di spionaggio internazionale',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'bird',
      label: 'Il piccione "spia" scagionato nel 2024',
      origin: 'India · 2023–2024',
      meta: 'ERA UN PICCIONE DA GARA DI TAIWAN',
      fact: 'Il volatile portava anelli con scritte scambiate per ideogrammi in codice. Dopo otto mesi in osservazione in una clinica veterinaria sotto sorveglianza, è stato identificato e liberato.'
    },
    {
      headline: 'Una cittadina giapponese usa 25 milioni di yen di fondi anti-Covid per costruire un calamaro rosa gigante da 13 metri',
      type: 'true',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'squid',
      label: 'Il monumento al calamaro di Noto',
      origin: 'Giappone (Ishikawa) · 2021',
      meta: 'CRITICATO ALL’INIZIO, POI CALAMITA TURISTICA',
      fact: 'Noto utilizzò parte degli incentivi statali di rilancio economico per erigere la gigantesca statua di calamaro volante. Dopo le polemiche iniziali, il flusso di curiosi e foto generò un forte ritorno pubblicitario.'
    },
    {
      headline: 'In Italia un uomo litiga con la moglie, esce a fare due passi e cammina per 450 km fino alla costa adriatica',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'walk',
      label: 'Da Como a Fano a piedi',
      origin: 'Italia · Novembre 2020',
      meta: 'FERMATO ALLE 2 DI NOTTE · MULTATO 400€',
      fact: 'Durante il coprifuoco del 2020, un 48enne fermato a Fano raccontò agli agenti increduli di essere partito a piedi da Como una settimana prima per "sbollire la rabbia". Controllati i fatti, era tutto vero.'
    },
    {
      headline: 'Un paesino austriaco cambia ufficialmente nome perché i turisti continuavano a rubargli i cartelli stradali',
      type: 'true',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'sign',
      label: 'Addio a "Fucking", benvenuta "Fugging"',
      origin: 'Austria · Gennaio 2021',
      meta: 'TOPONIMO ANTICO DELL’XI SECOLO',
      fact: 'Stanco di foto goliardiche e furti continui della segnaletica d’ingresso, il consiglio comunale votò di cambiare due lettere nel nome del villaggio a partire dal 1° gennaio 2021.'
    },
    {
      headline: 'Pizza Hut paga circa un milione di dollari all’agenzia spaziale russa per consegnare una pizza sull’orbita terrestre',
      type: 'true',
      difficulty: 'hard',
      category: 'SPAZIO',
      icon: 'pizza',
      label: 'La prima pizza consegnata nello spazio',
      origin: 'ISS · Maggio 2001',
      meta: 'AL SALAME: IL PEPERONCINO AMMUFFIVA',
      fact: 'Molto prima del pizza party di Nespoli, nel 2001 un cargo Progress consegnò al cosmonauta Yuri Usachov una pizza sottovuoto più salata del normale (per compensare l’alterazione del gusto in microgravità).'
    },
    {
      headline: 'Un intrattenitore francese mangia pezzo per pezzo un intero aereo Cessna 150 nell’arco di due anni',
      type: 'true',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'plane',
      label: 'Michel Lotito, "Monsieur Mangetout"',
      origin: 'Francia · 1978–1980',
      meta: 'GUINNESS DEI PRIMATI',
      fact: 'Affetto da picacismo e dotato di uno stomaco insolitamente resistente, Lotito tagliò e ingerì piccoli frammenti metallici di biciclette, TV e di un intero aereo leggero tra il 1978 e il 1980.'
    },
    {
      headline: 'Un comico americano lancia una campagna mondiale che ribalta il premio "Uccello del Secolo" in Nuova Zelanda',
      type: 'true',
      difficulty: 'hard',
      category: 'CULTURA',
      icon: 'bird',
      label: 'L’ondata del puteketeke di John Oliver',
      origin: 'Nuova Zelanda · 2023',
      meta: 'CARTELLONI DA TIMES SQUARE A TOKYO',
      fact: 'Sfruttando le regole aperte al voto estero, John Oliver tappezzò il mondo di manifesti ironici per lo svasso crestato (puteketeke), mandando in tilt il sito del concorso e facendolo vincere a valanga.'
    },

    /* ===================== FAKE NEWS — CLASSICA (17) ===================== */
    {
      headline: 'La BBC annuncia che in Svizzera gli agricoltori raccolgono spaghetti freschi dagli alberi grazie all’inverno mite',
      type: 'fake',
      difficulty: 'classic',
      category: 'CIBO',
      icon: 'tv',
      label: 'Pesce d’aprile leggendario di Panorama',
      origin: 'BBC · 1° aprile 1957',
      meta: 'BEFFA STORICA TELEVISIVA',
      fact: 'Centinaia di telespettatori chiamarono la BBC chiedendo come coltivare il proprio albero di spaghetti. La rete rispose gentilmente: «Mettete un rametto in una latta di salsa di pomodoro e sperate bene».',
      featured: true,
      bonusTag: 'BUFALA D’ORO!',
      bonusQuip: 'Forse il più celebre pesce d’aprile della storia della TV: in Ticino gli alberi non fanno tagliatelle!'
    },
    {
      headline: 'Burger King lancia il "Whopper per mancini" con tutti i condimenti ruotati esattamente di 180 gradi',
      type: 'fake',
      difficulty: 'classic',
      category: 'CIBO',
      icon: 'alert',
      label: 'Pesce d’aprile su USA Today',
      origin: 'Stati Uniti · 1° aprile 1998',
      meta: 'PUBBLICITÀ A PAGINA INTERA',
      fact: 'Migliaia di clienti entrarono nei ristoranti chiedendo il panino per mancini — e tantissimi altri pretesero per sicurezza la versione "per destrorsi". Ovviamente gli ingredienti erano sempre rotondi uguali.',
      featured: true,
      bonusTag: 'CLASSICO!',
      bonusQuip: '«Ruotare di 180 gradi un hamburger simmetrico»: un capolavoro assoluto di marketing del 1° aprile.'
    },
    {
      headline: 'Taco Bell compra la storica Liberty Bell americana per ridurre il debito pubblico e la ribattezza "Taco Liberty Bell"',
      type: 'fake',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'bell',
      label: 'Pesce d’aprile su sei grandi quotidiani',
      origin: 'Stati Uniti · 1° aprile 1996',
      meta: 'SCHERZO AZIENDALE',
      fact: 'La finta notizia provocò centinaia di telefonate infuriate al parco storico di Philadelphia. Il portavoce della Casa Bianca stette al gioco annunciando la vendita del Lincoln Memorial a Wendy’s.'
    },
    {
      headline: 'La BBC filma per la prima volta una colonia di pinguini in Antartide capaci di volare fino in Sud America',
      type: 'fake',
      difficulty: 'classic',
      category: 'SCIENZA',
      icon: 'bird',
      label: 'Finto trailer narrato da Terry Jones',
      origin: 'BBC · 1° aprile 2008',
      meta: 'EFFETTI SPECIALI DIGITALI',
      fact: 'Lo spettacolare filmato in computer grafica fece il giro del mondo prima che la BBC pubblicasse il video del backstage svelando il pesce d’aprile.'
    },
    {
      headline: 'Il CERN di Ginevra annuncia di aver rilevato sperimentalmente la "Forza" dei Jedi di Star Wars',
      type: 'fake',
      difficulty: 'classic',
      category: 'SCIENZA',
      icon: 'zap',
      label: 'Comunicato ironico del 1° aprile',
      origin: 'CERN · 1° aprile 2015',
      meta: 'SCHERZO SCIENTIFICO UFFICIALE',
      fact: 'Il laboratorio più serio d’Europa scherzò citando un ricercatore fittizio ("Ben Kenobi") e il potenziamento di LHC. I fan di Guerre Stellari lo condivisero a raffica.'
    },
    {
      headline: 'Google lancia un nuovo motore di ricerca in grado di riprodurre odori e profumi direttamente dallo schermo',
      type: 'fake',
      difficulty: 'classic',
      category: 'TECH',
      icon: 'nose',
      label: 'Google Nose — beta olfattiva',
      origin: 'Google · 1° aprile 2013',
      meta: 'PESCE D’APRILE TECH',
      fact: 'Il video promozionale parlava seriamente di "Aromabase" e micro-impulsi di fotoni e onde sonore. Inutile annusare il telefono: profuma solo di vetro e impronte digitali.'
    },
    {
      headline: 'Google presenta una bevanda intelligente che legge il tuo DNA dal tappo per ottimizzare le ricerche online',
      type: 'fake',
      difficulty: 'classic',
      category: 'TECH',
      icon: 'flask',
      label: 'Google Gulp',
      origin: 'Google · 1° aprile 2005',
      meta: 'PESCE D’APRILE TECH',
      fact: 'Tra i gusti inventati c’erano "Beta Carrot" e "Sero-Tonic Water". Nessuna bibita Google è mai finita davvero sugli scaffali dei supermercati.'
    },
    {
      headline: 'Svezia e Svizzera firmano un accordo storico per fondersi in un solo Paese chiamato "Swedenland"',
      type: 'fake',
      difficulty: 'classic',
      category: 'MONDO',
      icon: 'globe',
      label: 'Scherzo social diplomatico',
      origin: 'Twitter/X · 1° aprile 2016',
      meta: 'SCAMBIO: ARINGHE CONTRO CIOCCOLATO',
      fact: 'Per prendere in giro chi li confonde sempre, gli account ufficiali dei due Paesi annunciarono di unire bandiere, banche e mobili da montare in un unico Stato alpino-scandinavo.'
    },
    {
      headline: 'Un quotidiano di Milano annuncia l’obbligo di targa e fanalini posteriori per tutti i cavalli in città',
      type: 'fake',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'newspaper',
      label: 'Pesce d’aprile de "La Notte"',
      origin: 'Italia · 1° aprile 1961',
      meta: 'STORICA BEFFA GIORNALISTICA',
      fact: 'Un classico pesce d’aprile italiano d’altri tempi: nessun cavallo milanese dovette mai montare le frecce o fare la revisione in motorizzazione.'
    },
    {
      headline: 'Un telegiornale italiano annuncia in diretta la scoperta di ricchi giacimenti di petrolio su Marte',
      type: 'fake',
      difficulty: 'classic',
      category: 'SPAZIO',
      icon: 'rocket',
      label: 'Pesce d’aprile in edizione TV',
      origin: 'Italia (Tg2) · 1° aprile 2004',
      meta: 'SCHERZO TELEVISIVO',
      fact: 'L’edizione del 1° aprile 2004 del Tg2 diffuse la finta notizia attribuendola alla NASA. Naturalmente sul Pianeta Rosso non esiste alcun giacimento petrolifero confermato.'
    },
    {
      headline: 'Un sito Internet vende istruzioni per crescere gattini vivi in barattoli di vetro a forma di bonsai',
      type: 'fake',
      difficulty: 'classic',
      category: 'TECH',
      icon: 'mask',
      label: 'Bonsai Kitten — satira virale',
      origin: 'Web (MIT) · 2000',
      meta: 'BUFALA CHE SCATENÒ PROTESTE',
      fact: 'Creato da uno studente del MIT per ironizzare sulla creduloneria del web, il sito fece infuriare migliaia di persone e associazioni: nessun gatto reale fu mai maltrattato.'
    },
    {
      headline: 'Il "polpo arboricolo del Pacifico" viene dichiarato a rischio estinzione perché vive tra i rami dei pini',
      type: 'fake',
      difficulty: 'classic',
      category: 'SCIENZA',
      icon: 'squid',
      label: 'Pacific Northwest Tree Octopus',
      origin: 'Web (Lyle Zapato) · 1998',
      meta: 'USATO NELLE SCUOLE COME TEST ANTI-FAKE',
      fact: 'Il finto sito naturalistico fu così curato da diventare un caso di studio in molte scuole americane: tantissimi studenti ci cascarono nonostante il polpo viva ovviamente solo in acqua.'
    },
    {
      headline: 'In Giappone un nuovo decreto vieta di sbadigliare in ufficio senza aver compilato un modulo di richiesta',
      type: 'fake',
      difficulty: 'classic',
      category: 'MONDO',
      icon: 'clock',
      label: 'Bufala satirica originale',
      origin: 'Satira originale · Falso',
      meta: 'NON È MAI ESISTITO',
      fact: 'Gioca sul famoso stereotipo della rigidità d’ufficio giapponese, ma nessun decreto ha mai richiesto un modulo per sbadigliare (e al massimo qualcuno ti offre un caffè).'
    },
    {
      headline: 'L’UNESCO riconosce il "parcheggio in doppia fila con le quattro frecce" come patrimonio culturale urbano',
      type: 'fake',
      difficulty: 'classic',
      category: 'CULTURA',
      icon: 'ban',
      label: 'Bufala satirica originale',
      origin: 'Satira originale · Falso',
      meta: 'NON TUTTI GLI "USI LOCALI" VANNO PREMIATI',
      fact: 'Anche se qualcuno sostiene sia un’antica arte praticata con maestria quotidiana, l’UNESCO non ha ancora inserito le quattro frecce d’emergenza in lista.'
    },
    {
      headline: 'Un locale in centro a Milano inserisce sullo scontrino un supplemento da 15 euro di "aria condizionata sospesa"',
      type: 'fake',
      difficulty: 'classic',
      category: 'CRONACA',
      icon: 'receipt',
      label: 'Bufala satirica originale',
      origin: 'Satira originale · Falso',
      meta: 'INVENTATA PER QUESTO QUIZ',
      fact: 'Ispirata al caffè sospeso napoletano e agli scontrini più discussi sui social, ma completamente inventata: nessun ristorante ha fatto pagare un condizionatore sospeso al tavolo successivo.'
    },
    {
      headline: 'Un’app svedese di intelligenza artificiale traduce i miagolii dei gatti in recensioni di mobili IKEA',
      type: 'fake',
      difficulty: 'classic',
      category: 'TECH',
      icon: 'paw',
      label: 'Bufala satirica originale',
      origin: 'Satira originale · Falso',
      meta: 'PICCOLO OMAGGIO A IKEA O DEATH METAL',
      fact: 'Inutile provare: se il tuo gatto miagola davanti al divano Klippan, non sta dando 4 stelle alla comodità ma chiede solo le crocchette.'
    },
    {
      headline: 'La Francia introduce un dazio doganale speciale su ogni cappuccino ordinato dai turisti dopo le 11 del mattino',
      type: 'fake',
      difficulty: 'classic',
      category: 'CIBO',
      icon: 'coffee',
      label: 'Bufala satirica originale',
      origin: 'Satira originale · Falso',
      meta: 'NESSUNA POLIZIA DEL CAPPUCCINO',
      fact: 'Al massimo riceverete uno sguardo severo da un barista italiano indignato, ma né Parigi né la dogana hanno mai tassato la schiuma di latte del pomeriggio.'
    },

    /* ===================== FAKE NEWS — DIFFICILE (17) ===================== */
    {
      headline: 'Dai canali di Livorno vengono ripescate tre sculture autentiche gettate da Amedeo Modigliani',
      type: 'fake',
      difficulty: 'hard',
      category: 'CULTURA',
      icon: 'mask',
      label: 'La celebre beffa delle teste di Modigliani',
      origin: 'Italia (Livorno) · Estate 1984',
      meta: 'FALSIFICATE DA TRE STUDENTI CON UN TRAPANO',
      fact: 'Perfino grandissimi critici d’arte gridarono al capolavoro ritrovato. Poche settimane dopo tre ragazzi livornesi (e l’artista Angelo Froglia) confessarono di averle scolpite per scherzo in pochi giorni.',
      featured: true,
      customAudio: './audio/modigliani-local.mp3',
      bonusTag: 'BEFFA STORICA!',
      bonusQuip: 'La madre di tutte le burle italiane: i critici giurarono che erano autentiche… finché uscirono le foto col trapano! (È proprio la storia di «Teste di Modì» di Caparezza.)'
    },
    {
      headline: 'In una cava del Sussex viene scoperto il fossile dell’"Uomo di Piltdown", anello mancante tra scimmia e uomo',
      type: 'fake',
      difficulty: 'hard',
      category: 'SCIENZA',
      icon: 'skull',
      label: 'Frode paleoantropologica storica',
      origin: 'Regno Unito · 1912 (smascherato nel 1953)',
      meta: 'CRANIO MEDIEVALE + MASCELLA DI ORANGO',
      fact: 'Per oltre quarant’anni fu celebrato come il più antico inglese mai esistito. Solo nel 1953 i test chimici dimostrarono che era un falso assemblato con ossa di epoche e specie diverse.'
    },
    {
      headline: 'Due cugine inglesi fotografano vere fate alate mentre giocano nei boschi di Cottingley',
      type: 'fake',
      difficulty: 'hard',
      category: 'STORIA',
      icon: 'camera',
      label: 'Le fate di Cottingley',
      origin: 'Regno Unito · 1917',
      meta: 'INGANNÒ ARTHUR CONAN DOYLE',
      fact: 'Le due ragazze avevano ritagliato figure da un libro e le avevano fissate con degli spilloni. Negli anni ’80 ammisero definitivamente la burla, che aveva convinto perfino il creatore di Sherlock Holmes.'
    },
    {
      headline: 'Il Guardian dedica un supplemento di 7 pagine alla repubblica tropicale di San Serriffe nell’Oceano Indiano',
      type: 'fake',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'newspaper',
      label: 'L’isola fatta di caratteri tipografici',
      origin: 'The Guardian · 1° aprile 1977',
      meta: 'CAPITALE: BODONI · ISOLE: UPPER/LOWER CAISSE',
      fact: 'Le agenzie di viaggio furono sommerse da richieste di prenotazione per la finta isola. Ogni nome era in realtà una battuta da tipografi (sans-serif, Bodoni, Pica).'
    },
    {
      headline: 'I New York Mets mettono sotto contratto un monaco cresciuto in Tibet che lancia la palla a 168 miglia orarie',
      type: 'fake',
      difficulty: 'hard',
      category: 'SPORT',
      icon: 'trophy',
      label: 'Il fenomeno inesistente Sidd Finch',
      origin: 'Sports Illustrated · Aprile 1985',
      meta: 'SCRITTO DA GEORGE PLIMPTON',
      fact: 'I tifosi esultarono per giorni prima di accorgersi che le iniziali del sottotitolo formavano la frase "HAPPY APRIL FOOLS DAY". Nessun lanciatore umano ha mai sfiorato quelle velocità.'
    },
    {
      headline: 'Un bambino di 6 anni prende il volo dentro un pallone argentato a elio inseguito in diretta TV da tutta l’America',
      type: 'fake',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'ufo',
      label: 'Il caso "Balloon Boy"',
      origin: 'Colorado, USA · 15 ottobre 2009',
      meta: 'MESSINSCENA DEI GENITORI',
      fact: 'Il pallone volò davvero facendo scattare la Guardia Nazionale e chiudendo i voli a Denver, ma il bimbo era rimasto nascosto in soffitta su istruzione dei genitori in cerca di un reality show.'
    },
    {
      headline: 'Un quotidiano di New York pubblica le scoperte di un super-telescopio: uomini-pipistrello e castori bipedi sulla Luna',
      type: 'fake',
      difficulty: 'hard',
      category: 'SPAZIO',
      icon: 'telescope',
      label: 'The Great Moon Hoax',
      origin: 'The Sun (New York) · Agosto 1835',
      meta: 'SEI ARTICOLI DI PURO SCOPPIO MEDIATICO',
      fact: 'Scritta per satira e per far salire le copie vendute, la serie attribuita all’astronomo Sir John Herschel venne letta letteralmente da migliaia di newyorkesi prima che l’inganno venisse svelato.'
    },
    {
      headline: 'Una biblioteca pubblica finlandese assume due oche addestrate per segnalare con le grida chi parla troppo forte',
      type: 'fake',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'bird',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'NESSUNA OCA BIBLIOTECARIA',
      fact: 'Le biblioteche finlandesi sono celebri per il silenzio e i servizi innovativi, ma nessuno ha mai arruolato oche da guardia — farebbero molto più rumore degli studenti.'
    },
    {
      headline: 'Un comune toscano reintroduce una tassa antica da 2 euro per chi stende le lenzuola bianche al sole di domenica',
      type: 'fake',
      difficulty: 'hard',
      category: 'LEGGE',
      icon: 'stamp',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'CONTIENE UN BRICIOLO DI STILE "LEGGE STRANA"',
      fact: 'Suona esattamente come una reale ordinanza estiva di qualche piccolo borgo italiano, ma è inventata di sana pianta: il bucato domenicale resta esente da bolli.'
    },
    {
      headline: 'Una linea ferroviaria di Kyoto installa cuscini riscaldati attivabili solo scansionando lo scontrino del caffè in stazione',
      type: 'fake',
      difficulty: 'hard',
      category: 'TECH',
      icon: 'train',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'Sembra vero perché è il Giappone… ma no!',
      fact: 'In Giappone esistono sedili caldi e trovate geniali sui treni, ma nessuna compagnia ferroviaria ha mai vincolato la temperatura del cuscino al QR code di un espresso.'
    },
    {
      headline: 'Un paesino del Manitoba, in Canada, mette a concorso la carica onoraria di "Sindaco dei castori" con fascia tricolore',
      type: 'fake',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'crown',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'ESISTONO GATTI E CANI SINDACO, NON QUESTO',
      fact: 'Al contrario del gatto Stubbs in Alaska o del cane Duke in Minnesota (veri!), questa elezione di un sindaco dei castori in Manitoba è completamente inventata.'
    },
    {
      headline: 'Una città della Baviera inaugura una corsia speciale riservata ai monopattini lenti sotto i 9 chilometri orari',
      type: 'fake',
      difficulty: 'hard',
      category: 'CRONACA',
      icon: 'speed',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'TRAFFICO INVENTATO',
      fact: 'Tra piste ciclabili e limiti di velocità sempre più rigidi sembra plausibilissima, ma nessun comune bavarese ha mai dipinto una corsia "lumaca" per monopattini.'
    },
    {
      headline: 'Un museo di Copenaghen lascia esposto per tre anni un vecchio aspirapolvere dimenticato credendolo un’opera d’arte',
      type: 'fake',
      difficulty: 'hard',
      category: 'CULTURA',
      icon: 'museum',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'ESISTONO MODELLI STORICI, NON "DIMENTICATI"',
      fact: 'Il Designmuseum Danmark espone davvero aspirapolvere storici come icone di design industriale, ma non si tratta mai di un elettrodomestico dimenticato per sbaglio dagli addetti alle pulizie.'
    },
    {
      headline: 'Uno zoo di Sydney insegna a due koala a estrarre le palline per la semifinale della lotteria statale',
      type: 'fake',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'paw',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'NON COME IL POLPO PAUL',
      fact: 'I koala dormono fino a 18–20 ore al giorno e si muovono solo per mangiare eucalipto: affidare loro un’estrazione pubblica finirebbe sempre rinviata al giorno dopo.'
    },
    {
      headline: 'Un comune del Molise offre lo sconto sulla TARI ai cittadini che battezzano il proprio cane con un nome latino',
      type: 'fake',
      difficulty: 'hard',
      category: 'LEGGE',
      icon: 'receipt',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'DETTAGLIO "LATINO" INVENTATO',
      fact: 'Molti comuni italiani reali offrono sconti TARI a chi adotta un cane dal canile municipale. Il requisito di chiamarlo "Brutus" o "Aurelius" però è una burla creata apposta per ingannarvi.'
    },
    {
      headline: 'Il consiglio locale di Loch Ness apre ufficialmente un registro anagrafico per dichiarare eventuali "mostri residenti"',
      type: 'fake',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'wave',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'SOLO TURISMO, NESSUN CODICE FISCALE',
      fact: 'Nonostante Nessie sia l’attrazione economica principale della zona, le autorità scozzesi non hanno mai previsto un modulo di residenza per criptidi lacustri.'
    },
    {
      headline: 'Un’isola delle Azzorre sostituisce i numeri civici delle abitazioni con il nome dei venti che soffiano sulla facciata',
      type: 'fake',
      difficulty: 'hard',
      category: 'MONDO',
      icon: 'compass',
      label: 'Bufala verosimile originale',
      origin: 'Bufala originale · Falso',
      meta: 'POETICA, MA IMPOSSIBILE PER I CORRIERI',
      fact: 'In Portogallo le targhe stradali in ceramica azulejo sono bellissime e tradizionali, ma continuano tutte a usare normalissimi numeri civici.'
    }
  ],

  ranks: [
    {
      min: 0,
      max: 20,
      title: 'VITTIME DEL CLICKBAIT',
      subtitle: 'Avete appena cliccato su "Un principe vuole regalarvi un milione di euro".'
    },
    {
      min: 21,
      max: 40,
      title: 'CATENA DI WHATSAPP',
      subtitle: 'Inoltrato molte volte, verificato quasi mai: serve un po’ di fiuto in più!'
    },
    {
      min: 41,
      max: 60,
      title: 'MEZZI REPORTER, MEZZI TROLL',
      subtitle: 'Equilibrio perfetto tra giornalismo d’inchiesta e titoli da prima pagina assurda.'
    },
    {
      min: 61,
      max: 80,
      title: 'FACT-CHECKER DA PALCO',
      subtitle: 'Ottimo occhio critico! Difficile farvi bere un pesce d’aprile senza fonti.'
    },
    {
      min: 81,
      max: 99,
      title: 'CAPOREDATTORI ANTI-BUFALA',
      subtitle: 'Riconoscete le vere assurdità storiche dalle trappole più raffinate.'
    },
    {
      min: 100,
      max: 100,
      title: 'PREMIO PULITZER DELLA SALA',
      subtitle: 'Punteggio perfetto. Da domani tutte le redazioni vi chiedono di controllare le bozze.'
    }
  ]
};

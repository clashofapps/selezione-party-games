/* VERA o FAKE — Logica di gioco dal vivo per alzata di mano, 100% offline */
(function () {
  'use strict';

  const DATA = window.FOTN_DATA;
  const SOUND = window.FOTN_SOUND;
  const STORAGE_KEY = 'vera-o-fake-prefs-v1';

  /* Icone SVG inline per le card di rivelazione (zero asset esterni) */
  const ART_ICONS = {
    shield: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M60 14l38 14v30c0 24-16 40-38 48-22-8-38-24-38-48V28z"/><path d="M44 58l12 12 22-24" stroke-linecap="square"/></svg>',
    heart: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M60 96S20 72 20 44a22 22 0 0 1 40-12 22 22 0 0 1 40 12c0 28-40 52-40 52z"/></svg>',
    cube: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><polygon points="60,16 100,38 100,82 60,104 20,82 20,38"/><path d="M20 38l40 22 40-22M60 60v44"/></svg>',
    rocket: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 16c18 16 24 40 24 60H36c0-20 6-44 24-60z"/><circle cx="60" cy="48" r="9"/><path d="M36 62l-16 18h16M84 62l16 18H84M48 76l12 26 12-26"/></svg>',
    crown: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><polygon points="18,86 14,34 40,56 60,24 80,56 106,34 102,86"/><line x1="18" y1="96" x2="102" y2="96"/></svg>',
    pizza: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M60 18L102 92a82 82 0 0 1-84 0z"/><path d="M28 74a62 62 0 0 0 64 0"/><circle cx="52" cy="54" r="5" fill="currentColor"/><circle cx="68" cy="64" r="5" fill="currentColor"/><circle cx="54" cy="76" r="4.5" fill="currentColor"/></svg>',
    baguette: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 94c-8-8-6-22 4-32L66 24c10-10 24-12 32-4s6 22-4 32L56 90c-10 10-24 12-32 4z"/><path d="M40 52l14 14M54 38l14 14M68 24l14 14M28 66l14 14"/></svg>',
    ban: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="6"><circle cx="60" cy="60" r="42"/><line x1="30" y1="30" x2="90" y2="90"/></svg>',
    medal: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M40 16h16l4 24-16 6zM80 16H64l-4 24 16 6z"/><circle cx="60" cy="74" r="28"/><polygon points="60,58 65,69 77,70 68,78 70,90 60,84 50,90 52,78 43,70 55,69" fill="currentColor"/></svg>',
    speed: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 82a42 42 0 1 1 80 0"/><path d="M60 80l24-30"/><circle cx="60" cy="80" r="7" fill="currentColor"/><path d="M28 62l8 4M42 44l6 6M78 44l-6 6M92 62l-8 4"/></svg>',
    beer: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="40" width="52" height="58" rx="6"/><path d="M78 52h16a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10H78"/><path d="M24 40c0-10 10-16 18-12 4-8 20-8 26 0 10-4 16 4 12 12"/><path d="M42 56v26M60 56v26"/></svg>',
    museum: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><polygon points="16,44 60,18 104,44"/><line x1="20" y1="44" x2="100" y2="44"/><path d="M30 44v44M50 44v44M70 44v44M90 44v44"/><line x1="16" y1="90" x2="104" y2="90"/><line x1="12" y1="100" x2="108" y2="100"/></svg>',
    trophy: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M34 24h52v26c0 18-11 30-26 30S34 68 34 50z"/><path d="M34 32H18c0 18 8 24 16 24M86 32h16c0 18-8 24-16 24M60 80v16M40 96h40"/></svg>',
    volcano: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><polygon points="16,96 46,48 74,48 104,96"/><ellipse cx="60" cy="24" rx="18" ry="6"/><ellipse cx="60" cy="36" rx="11" ry="4"/><path d="M52 48c0-4 16-4 16 0"/></svg>',
    ship: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M18 74h84l-14 22H32z"/><rect x="34" y="48" width="42" height="26"/><rect x="46" y="30" width="16" height="18"/><path d="M14 102c10-6 18 6 28 0s18 6 28 0 18 6 28 0"/></svg>',
    paw: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><ellipse cx="32" cy="48" rx="9" ry="13" transform="rotate(-18 32 48)"/><ellipse cx="52" cy="32" rx="9" ry="13"/><ellipse cx="74" cy="32" rx="9" ry="13"/><ellipse cx="92" cy="48" rx="9" ry="13" transform="rotate(18 92 48)"/><path d="M36 74c0-14 14-20 24-20s24 6 24 20c0 14-12 24-24 24s-24-10-24-24z"/></svg>',
    train: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="28" y="18" width="64" height="68" rx="12"/><rect x="40" y="32" width="40" height="24" rx="4"/><circle cx="46" cy="70" r="4.5" fill="currentColor"/><circle cx="74" cy="70" r="4.5" fill="currentColor"/><path d="M40 86l-10 18M80 86l10 18M34 98h52"/></svg>',
    stamp: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M46 56c0-12 6-18 6-24a10 10 0 1 1 16 0c0 6 6 12 6 24"/><rect x="24" y="56" width="72" height="22" rx="4"/><line x1="18" y1="92" x2="102" y2="92" stroke-width="8"/></svg>',
    compass: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><circle cx="60" cy="60" r="42"/><polygon points="60,28 72,60 60,92 48,60"/><circle cx="60" cy="60" r="5" fill="currentColor"/></svg>',
    vault: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="18" y="20" width="84" height="76" rx="6"/><circle cx="60" cy="58" r="20"/><path d="M60 38v40M40 58h40M30 96v8M90 96v8"/></svg>',
    wave: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M16 48c14-14 26 14 40 0s26 14 48 0"/><path d="M16 70c14-14 26 14 40 0s26 14 48 0"/><path d="M16 92c14-14 26 14 40 0s26 14 48 0"/></svg>',
    tower: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 14l14 86M60 14L46 100M34 100l18-32M86 100L68 68M46 68h28M40 82h40M52 46h16"/><path d="M46 100a14 14 0 0 1 28 0"/></svg>',
    clock: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><circle cx="60" cy="60" r="42"/><path d="M60 34v28l20 12"/></svg>',
    plane: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M16 68l36-10 38-36c6-6 14-4 14 2s-4 10-8 14L66 68l-8 34-10-4 2-24-22 6-6 14-8-2 4-16z"/></svg>',
    ufo: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M40 54a20 20 0 0 1 40 0"/><ellipse cx="60" cy="58" rx="44" ry="16"/><path d="M44 74l-10 26M76 74l10 26M60 76v24"/></svg>',
    bird: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 76c10-28 32-44 58-42 6 0 12 4 14 10l12 4-12 6c-2 22-22 36-46 36-10 0-18-4-26-14z"/><circle cx="76" cy="46" r="3.5" fill="currentColor"/><path d="M44 64c12 4 22-2 26-12"/></svg>',
    squid: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 16l22 26c0 16-10 26-22 26S38 58 38 42z"/><circle cx="50" cy="48" r="3.5" fill="currentColor"/><circle cx="70" cy="48" r="3.5" fill="currentColor"/><path d="M44 66c-12 14-6 26-18 36M54 68c-4 14 2 26-4 36M66 68c4 14-2 26 4 36M76 66c12 14 6 26 18 36"/></svg>',
    walk: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="62" cy="24" r="10"/><path d="M58 38l-4 32-18 30M54 70l22 14 8 20M58 44l-20 12-6 12M58 44l18 14 14-4"/></svg>',
    sign: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="20" y="26" width="80" height="36" rx="4"/><line x1="60" y1="62" x2="60" y2="104"/><line x1="36" y1="44" x2="84" y2="44"/></svg>',
    tv: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="18" y="34" width="84" height="60" rx="8"/><path d="M40 16l20 18 20-18"/><line x1="76" y1="50" x2="76" y2="78"/><line x1="88" y1="52" x2="88" y2="52"/><line x1="88" y1="64" x2="88" y2="64"/><rect x="30" y="48" width="36" height="32" rx="3"/></svg>',
    alert: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="square"><polygon points="60,16 106,96 14,96"/><line x1="60" y1="44" x2="60" y2="68"/><circle cx="60" cy="82" r="3.5" fill="currentColor"/></svg>',
    bell: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M30 82c0-30 12-48 30-48s30 18 30 48l10 10H20z"/><circle cx="60" cy="24" r="6"/><path d="M50 92a10 10 0 0 0 20 0"/></svg>',
    zap: '<svg viewBox="0 0 120 120" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><polygon points="68,12 26,66 56,66 44,108 94,50 62,50"/></svg>',
    nose: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M62 20c2 26 24 44 24 62 0 14-14 18-24 12-6 4-16 2-20-6"/><path d="M40 78c4 0 8 4 8 8M72 78c-4 0-8 4-8 8"/></svg>',
    flask: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M46 18h28M50 18v28L26 90a8 8 0 0 0 7 12h54a8 8 0 0 0 7-12L70 46V18"/><line x1="36" y1="74" x2="84" y2="74"/></svg>',
    globe: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5"><circle cx="60" cy="60" r="42"/><ellipse cx="60" cy="60" rx="18" ry="42"/><line x1="18" y1="60" x2="102" y2="60"/><line x1="25" y1="40" x2="95" y2="40"/><line x1="25" y1="80" x2="95" y2="80"/></svg>',
    newspaper: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="18" y="20" width="84" height="80" rx="4"/><rect x="30" y="34" width="60" height="16"/><rect x="30" y="60" width="24" height="26"/><path d="M64 62h26M64 74h26M64 86h18"/></svg>',
    mask: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M22 30h76v28c0 24-16 40-38 46-22-6-38-22-38-46z"/><path d="M36 52c4-4 12-4 16 0M68 52c4-4 12-4 16 0"/><path d="M44 74c8 8 24 8 32 0"/></svg>',
    receipt: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M28 18h64v84l-12-8-10 8-10-8-10 8-10-8-12 8z"/><path d="M42 40h36M42 56h36M42 72h22"/></svg>',
    coffee: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M24 44h60v34c0 16-14 26-30 26s-30-10-30-26z"/><path d="M84 52h10a12 12 0 0 1 0 24H84"/><path d="M40 28c0-8 8-8 8-14M58 28c0-8 8-8 8-14M74 28c0-8 8-8 8-14"/></svg>',
    skull: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M60 16c-24 0-38 16-38 38 0 15 8 24 14 29v17h48V83c6-5 14-14 14-29 0-22-14-38-38-38z"/><circle cx="44" cy="54" r="9" fill="currentColor"/><circle cx="76" cy="54" r="9" fill="currentColor"/><polygon points="60,64 54,76 66,76" fill="currentColor"/><path d="M48 88v12M60 88v12M72 88v12"/></svg>',
    camera: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M18 40h20l8-14h28l8 14h20v56H18z"/><circle cx="60" cy="68" r="18"/><circle cx="88" cy="52" r="3" fill="currentColor"/></svg>',
    telescope: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M24 54l68-28 8 18-68 28z"/><path d="M60 56v24M60 80l-24 24M60 80l24 24M60 80v24"/></svg>'
  };

  const els = {
    body: document.body,
    screenIntro: document.getElementById('screen-intro'),
    screenGame: document.getElementById('screen-game'),
    screenSummary: document.getElementById('screen-summary'),
    phaseQuestion: document.getElementById('phase-question'),
    phaseReveal: document.getElementById('phase-reveal'),
    revealFlash: document.getElementById('reveal-flash'),
    particles: document.getElementById('particles-layer'),
    intrusionToast: document.getElementById('intrusion-toast'),
    intrusionToastText: document.getElementById('intrusion-toast-text'),

    btnStart: document.getElementById('btn-start'),
    btnIntroMusic: document.getElementById('btn-intro-music'),
    btnIntroSound: document.getElementById('btn-intro-sound'),
    btnIntroShortcuts: document.getElementById('btn-intro-shortcuts'),

    progressFill: document.getElementById('progress-fill'),
    roundCounter: document.getElementById('round-counter'),
    scoreLabel: document.getElementById('score-label'),
    scoreCorrect: document.getElementById('score-correct'),
    scoreWrong: document.getElementById('score-wrong'),

    btnTimer: document.getElementById('btn-timer'),
    timerReadout: document.getElementById('timer-readout'),
    timerBarWrap: document.getElementById('timer-bar-wrap'),
    timerBarFill: document.getElementById('timer-bar-fill'),
    btnHandsToggle: document.getElementById('btn-hands-toggle'),
    btnFont: document.getElementById('btn-font'),
    btnBlackout: document.getElementById('btn-blackout'),
    btnMusic: document.getElementById('btn-music'),
    btnSound: document.getElementById('btn-sound'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnShortcuts: document.getElementById('btn-shortcuts'),
    btnQuit: document.getElementById('btn-quit'),

    cueBadge: document.getElementById('cue-badge'),
    categoryTag: document.getElementById('category-tag'),
    difficultyTag: document.getElementById('difficulty-tag'),
    headlineStage: document.getElementById('headline-stage'),
    tabloidRibbon: document.getElementById('tabloid-ribbon'),
    mysteryHeadline: document.getElementById('mystery-headline'),
    btnVoteTrue: document.getElementById('btn-vote-true'),
    btnVoteFake: document.getElementById('btn-vote-fake'),
    handsRevealRow: document.getElementById('hands-reveal-row'),
    btnRevealNeutral: document.getElementById('btn-reveal-neutral'),

    handTallyPanel: document.getElementById('hand-tally-panel'),
    tallyTrueCount: document.getElementById('tally-true-count'),
    tallyFakeCount: document.getElementById('tally-fake-count'),
    tallyBarTrue: document.getElementById('tally-bar-true'),
    tallyBarFake: document.getElementById('tally-bar-fake'),
    tallyTruePct: document.getElementById('tally-true-pct'),
    tallyFakePct: document.getElementById('tally-fake-pct'),
    btnTallyCommit: document.getElementById('btn-tally-commit'),
    btnTallyReset: document.getElementById('btn-tally-reset'),

    verdictBanner: document.getElementById('verdict-banner'),
    revealCard: document.getElementById('reveal-card'),
    revealBadge: document.getElementById('reveal-badge'),
    revealOrigin: document.getElementById('reveal-origin'),
    revealArt: document.getElementById('reveal-art'),
    revealHeadline: document.getElementById('reveal-headline'),
    revealLabel: document.getElementById('reveal-label'),
    revealFact: document.getElementById('reveal-fact'),
    revealBonus: document.getElementById('reveal-bonus'),
    revealBonusTag: document.getElementById('reveal-bonus-tag'),
    revealBonusText: document.getElementById('reveal-bonus-text'),
    revealMeta: document.getElementById('reveal-meta'),
    revealTallySummary: document.getElementById('reveal-tally-summary'),
    revealFooterLeft: document.getElementById('reveal-footer-left'),
    revealBarcode: document.getElementById('reveal-barcode'),
    manualGradeRow: document.getElementById('manual-grade-row'),
    btnMarkCorrect: document.getElementById('btn-mark-correct'),
    btnMarkWrong: document.getElementById('btn-mark-wrong'),
    btnReplaySound: document.getElementById('btn-replay-sound'),
    btnNext: document.getElementById('btn-next'),
    btnNextLabel: document.getElementById('btn-next-label'),

    summaryScore: document.getElementById('summary-score'),
    summaryPct: document.getElementById('summary-pct'),
    summaryRank: document.getElementById('summary-rank'),
    summarySubtitle: document.getElementById('summary-subtitle'),
    summaryNote: document.getElementById('summary-note'),
    summaryList: document.getElementById('summary-list'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnReplaySame: document.getElementById('btn-replay-same'),
    btnBackMenu: document.getElementById('btn-back-menu'),

    blackout: document.getElementById('blackout-overlay'),
    shortcutsModal: document.getElementById('shortcuts-modal'),
    btnCloseShortcuts: document.getElementById('btn-close-shortcuts')
  };

  const state = {
    prefs: {
      count: 16,
      difficulty: 'mixed',
      mode: 'hands',
      tabloidStyle: false,
      sound: true,
      music: true
    },
    deck: [],
    index: 0,
    phase: 'intro', // 'intro' | 'question' | 'reveal' | 'summary'
    history: [],    // { entry, guess, outcome: 'correct' | 'wrong' | 'unscored', tally }
    tally: { true: 0, fake: 0 },
    tallyOpen: false,
    timerId: null,
    timerRemaining: 10000,
    timerDuration: 10000,
    lastTickSec: 10,
    summaryFilter: 'all',
    toastTimeout: null
  };

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if ([10, 16, 20, 30, 68].includes(saved.count)) state.prefs.count = saved.count;
      if (['mixed', 'classic', 'hard'].includes(saved.difficulty)) state.prefs.difficulty = saved.difficulty;
      if (['hands', 'solo'].includes(saved.mode)) state.prefs.mode = saved.mode;
      if (typeof saved.tabloidStyle === 'boolean') state.prefs.tabloidStyle = saved.tabloidStyle;
      if (typeof saved.sound === 'boolean') state.prefs.sound = saved.sound;
      if (typeof saved.music === 'boolean') state.prefs.music = saved.music;
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prefs));
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /* Costruisce un mazzo bilanciato tra news VERE e FAKE senza ripetizioni.
   * I casi "featured" disponibili nella difficoltà scelta sono inclusi per primi. */
  function buildDeck() {
    const diff = state.prefs.difficulty;
    const pool = DATA.entries.filter((item) => diff === 'mixed' || item.difficulty === diff);

    const truePool = pool.filter((item) => item.type === 'true');
    const trueFeatured = shuffle(truePool.filter((item) => item.featured));
    const trueOthers = shuffle(truePool.filter((item) => !item.featured));
    const trues = trueFeatured.concat(trueOthers);

    const fakePool = pool.filter((item) => item.type === 'fake');
    const fakeFeatured = shuffle(fakePool.filter((item) => item.featured));
    const fakeOthers = shuffle(fakePool.filter((item) => !item.featured));
    const fakes = fakeFeatured.concat(fakeOthers);

    const maxAvailable = Math.min(state.prefs.count, trues.length + fakes.length);
    const half = Math.floor(maxAvailable / 2);
    const picked = shuffle(
      trues.slice(0, half).concat(fakes.slice(0, maxAvailable - half))
    );

    // Evita lunghe serie consecutive tutte uguali (max 2 di fila se possibile)
    for (let i = 2; i < picked.length; i += 1) {
      if (picked[i].type === picked[i - 1].type && picked[i].type === picked[i - 2].type) {
        const swapIdx = picked.findIndex((item, idx) => idx > i && item.type !== picked[i].type);
        if (swapIdx !== -1) {
          const tmp = picked[i];
          picked[i] = picked[swapIdx];
          picked[swapIdx] = tmp;
        }
      }
    }
    return picked;
  }

  function syncIntroChips() {
    document.querySelectorAll('.chip[data-option]').forEach((btn) => {
      const opt = btn.getAttribute('data-option');
      const val = btn.getAttribute('data-value');
      const current = String(state.prefs[opt]);
      btn.classList.toggle('is-selected', current === val);
    });

    const maxForDiff = state.prefs.difficulty === 'mixed' ? 68 : 34;
    document.querySelectorAll('.chip[data-option="count"]').forEach((btn) => {
      const n = Number(btn.getAttribute('data-value'));
      btn.disabled = n > maxForDiff;
      btn.style.opacity = n > maxForDiff ? '0.35' : '1';
      btn.style.cursor = n > maxForDiff ? 'not-allowed' : 'pointer';
    });
    if (state.prefs.count > maxForDiff) {
      state.prefs.count = maxForDiff;
      syncIntroChips();
      return;
    }
    syncSoundUI();
    syncStyleUI();
  }

  function syncSoundUI() {
    SOUND.setEnabled(state.prefs.sound);
    SOUND.setMusicEnabled(state.prefs.music);
    const musicActive = state.prefs.sound && state.prefs.music;
    els.btnIntroSound.textContent = state.prefs.sound ? 'Audio: ON' : 'Audio: OFF';
    els.btnIntroMusic.textContent = state.prefs.music ? 'Jazz da Edicola: ON' : 'Jazz da Edicola: OFF';
    els.btnIntroMusic.style.opacity = state.prefs.sound ? '1' : '0.45';
    els.iconSoundOn.classList.toggle('is-hidden', !state.prefs.sound);
    els.iconSoundOff.classList.toggle('is-hidden', state.prefs.sound);
    els.btnSound.classList.toggle('is-active', false);
    els.btnMusic.classList.toggle('is-active', musicActive);
    els.btnMusic.setAttribute('aria-pressed', String(state.prefs.music));
  }

  function formatHeadline(raw) {
    if (!state.prefs.tabloidStyle) return raw;
    const trimmed = raw.trim().replace(/[.!]+$/, '');
    return `${trimmed}!`;
  }

  function syncStyleUI() {
    const tabloid = state.prefs.tabloidStyle;
    els.mysteryHeadline.classList.toggle('is-tabloid', tabloid);
    els.headlineStage.classList.toggle('is-tabloid', tabloid);
    els.tabloidRibbon.classList.toggle('is-hidden', !tabloid);
    els.btnFont.classList.toggle('is-active', tabloid);
    els.btnFont.setAttribute('aria-pressed', String(tabloid));

    const entry = state.deck[state.index];
    if (entry && state.phase === 'question') {
      els.mysteryHeadline.textContent = formatHeadline(entry.headline);
    }
  }

  function setActiveScreen(name) {
    state.phase = name;
    els.screenIntro.classList.toggle('is-active', name === 'intro');
    els.screenGame.classList.toggle('is-active', name === 'question' || name === 'reveal');
    els.screenSummary.classList.toggle('is-active', name === 'summary');

    els.screenIntro.setAttribute('aria-hidden', name !== 'intro');
    els.screenGame.setAttribute('aria-hidden', !(name === 'question' || name === 'reveal'));
    els.screenSummary.setAttribute('aria-hidden', name !== 'summary');

    if (name === 'intro' || name === 'summary' || name === 'question') {
      els.body.classList.remove('state-reveal-true', 'state-reveal-fake');
    }
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.timerRemaining = state.timerDuration;
    state.lastTickSec = Math.ceil(state.timerDuration / 1000);
    els.timerReadout.textContent = '10s';
    els.btnTimer.classList.remove('is-active', 'is-urgent');
    els.timerBarWrap.classList.remove('is-running');
    els.timerBarFill.style.width = '100%';
    els.timerBarFill.classList.remove('is-urgent');
  }

  function toggleTimer() {
    if (state.phase !== 'question') return;
    if (state.timerId !== null) {
      stopTimer();
      return;
    }
    state.timerRemaining = state.timerDuration;
    state.lastTickSec = Math.ceil(state.timerDuration / 1000);
    els.timerReadout.textContent = `${state.lastTickSec}s`;
    els.btnTimer.classList.add('is-active');
    els.timerBarWrap.classList.add('is-running');
    SOUND.playTick(false);

    const start = Date.now();
    state.timerId = setInterval(() => {
      const elapsed = Date.now() - start;
      const rem = Math.max(0, state.timerDuration - elapsed);
      state.timerRemaining = rem;
      const pct = (rem / state.timerDuration) * 100;
      const sec = Math.ceil(rem / 1000);
      els.timerBarFill.style.width = `${pct}%`;

      if (sec !== state.lastTickSec && sec > 0) {
        state.lastTickSec = sec;
        els.timerReadout.textContent = `${sec}s`;
        const urgent = sec <= 3;
        els.btnTimer.classList.toggle('is-urgent', urgent);
        els.timerBarFill.classList.toggle('is-urgent', urgent);
        SOUND.playTick(urgent);
      }

      if (rem <= 0) {
        clearInterval(state.timerId);
        state.timerId = null;
        els.timerReadout.textContent = '0s';
        els.timerBarFill.style.width = '0%';
        els.btnTimer.classList.add('is-urgent');
        SOUND.playTimerEnd();
      }
    }, 60);
  }

  function updateHudScore() {
    const correct = state.history.filter((h) => h.outcome === 'correct').length;
    const wrong = state.history.filter((h) => h.outcome === 'wrong').length;
    els.scoreCorrect.textContent = String(correct);
    els.scoreWrong.textContent = String(wrong);
    els.scoreLabel.textContent = state.prefs.mode === 'hands' ? 'Sala' : 'Punti';
  }

  function resetTally() {
    state.tally.true = 0;
    state.tally.fake = 0;
    renderTally();
  }

  function renderTally() {
    const t = state.tally.true;
    const f = state.tally.fake;
    const total = t + f;
    const tPct = total === 0 ? 0 : Math.round((t / total) * 100);
    const fPct = total === 0 ? 0 : 100 - tPct;
    els.tallyTrueCount.textContent = String(t);
    els.tallyFakeCount.textContent = String(f);
    els.tallyBarTrue.style.width = total === 0 ? '50%' : `${tPct}%`;
    els.tallyBarFake.style.width = total === 0 ? '50%' : `${fPct}%`;
    els.tallyTruePct.textContent = `${t} ${t === 1 ? 'mano' : 'mani'} · ${tPct}%`;
    els.tallyFakePct.textContent = `${f} ${f === 1 ? 'mano' : 'mani'} · ${fPct}%`;
  }

  function setTallyOpen(open) {
    state.tallyOpen = Boolean(open);
    els.handTallyPanel.classList.toggle('is-hidden', !state.tallyOpen);
    els.btnHandsToggle.classList.toggle('is-active', state.tallyOpen);
    els.btnHandsToggle.setAttribute('aria-pressed', String(state.tallyOpen));
  }

  function startRound(customDeck) {
    SOUND.ensure();
    SOUND.playClick();
    if (state.prefs.sound && state.prefs.music) SOUND.startMuzak();
    state.deck = customDeck ? customDeck.slice() : buildDeck();
    state.index = 0;
    state.history = [];
    setTallyOpen(false);
    els.btnHandsToggle.classList.toggle('is-hidden', state.prefs.mode !== 'hands');
    els.handsRevealRow.classList.toggle('is-hidden', state.prefs.mode !== 'hands');
    showQuestion();
  }

  function showQuestion() {
    stopTimer();
    resetTally();
    const entry = state.deck[state.index];
    if (!entry) {
      showSummary();
      return;
    }

    setActiveScreen('question');
    els.phaseQuestion.classList.add('is-active');
    els.phaseReveal.classList.remove('is-active');
    SOUND.resumeMuzakSoftly();

    const total = state.deck.length;
    const current = state.index + 1;
    els.roundCounter.textContent = `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    els.progressFill.style.width = `${((current - 1) / total) * 100}%`;
    updateHudScore();

    els.cueBadge.textContent = state.prefs.mode === 'hands' ? 'ALZATE LA MANO' : 'VERA O FAKE?';
    els.categoryTag.textContent = entry.category || 'CRONACA';
    const diffNames = { mixed: 'MISTA', classic: 'CLASSICA', hard: 'DIFFICILE' };
    els.difficultyTag.textContent = `${diffNames[state.prefs.difficulty]} · ${entry.difficulty === 'hard' ? 'TRAPPOLA' : 'NOTIZIA'}`;

    els.mysteryHeadline.style.animation = 'none';
    void els.mysteryHeadline.offsetWidth;
    els.mysteryHeadline.style.animation = '';
    els.mysteryHeadline.textContent = formatHeadline(entry.headline);
    syncStyleUI();
  }

  function renderBarcode(seedStr) {
    els.revealBarcode.textContent = '';
    for (let i = 0; i < 18; i += 1) {
      const code = seedStr.charCodeAt(i % seedStr.length);
      const bar = document.createElement('i');
      const w = ((code + i * 7) % 4) + 1;
      bar.style.width = `${w}px`;
      bar.style.opacity = i % 3 === 0 ? '0.95' : '0.68';
      els.revealBarcode.appendChild(bar);
    }
  }

  function spawnParticles(type) {
    const colors = type === 'true'
      ? ['#FFD43B', '#FFFFFF', '#4CD6A2', '#FFD43B']
      : ['#D61F2C', '#FF5560', '#F5F1E8', '#7A0D18'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.42;
    for (let i = 0; i < 20; i += 1) {
      const p = document.createElement('span');
      p.className = 'particle';
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.25;
      const dist = 120 + Math.random() * 240;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.background = colors[i % colors.length];
      p.style.width = `${8 + Math.random() * 10}px`;
      p.style.height = `${type === 'true' ? 8 + Math.random() * 10 : 4 + Math.random() * 14}px`;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 520}deg`);
      els.particles.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  }

  function triggerRevealEffects(entry) {
    const type = entry.type;
    els.revealFlash.className = 'reveal-flash';
    void els.revealFlash.offsetWidth;
    els.revealFlash.classList.add(type === 'true' ? 'flash-true' : 'flash-fake');

    if (type === 'true') {
      SOUND.playTrueReveal();
    } else {
      if (entry.customAudio) SOUND.playCustomOrFakeReveal(entry.customAudio);
      else SOUND.playFakeReveal();
      els.screenGame.classList.remove('shake-fake');
      void els.screenGame.offsetWidth;
      els.screenGame.classList.add('shake-fake');
    }
    spawnParticles(type);
  }

  function reveal(guess, tallySnapshot) {
    if (state.phase !== 'question') return;
    stopTimer();

    const entry = state.deck[state.index];
    const isTrue = entry.type === 'true';
    const hasGuess = guess === 'true' || guess === 'fake';
    const outcome = hasGuess ? (guess === entry.type ? 'correct' : 'wrong') : 'unscored';

    const record = {
      entry,
      guess: hasGuess ? guess : null,
      outcome,
      tally: tallySnapshot || null
    };
    state.history[state.index] = record;

    setActiveScreen('reveal');
    els.body.classList.remove('state-reveal-true', 'state-reveal-fake');
    els.body.classList.add(isTrue ? 'state-reveal-true' : 'state-reveal-fake');

    els.phaseQuestion.classList.remove('is-active');
    els.phaseReveal.classList.add('is-active');

    els.progressFill.style.width = `${((state.index + 1) / state.deck.length) * 100}%`;
    updateHudScore();

    els.verdictBanner.className = 'verdict-banner';
    const kindText = isTrue ? 'È UNA NOTIZIA VERA!' : 'È UNA FAKE NEWS!';
    if (outcome === 'correct') {
      els.verdictBanner.classList.add('is-correct');
      els.verdictBanner.textContent = `✓ ${state.prefs.mode === 'hands' ? 'LA SALA HA INDOVINATO' : 'ESATTO'}! ${kindText}`;
    } else if (outcome === 'wrong') {
      els.verdictBanner.classList.add('is-wrong');
      els.verdictBanner.textContent = `✗ FREGATI! ${kindText}`;
    } else {
      els.verdictBanner.classList.add(isTrue ? 'is-neutral-true' : 'is-neutral-fake');
      els.verdictBanner.textContent = kindText;
    }

    els.revealCard.className = `reveal-card ${isTrue ? 'is-true' : 'is-fake'}`;
    els.revealBadge.textContent = isTrue ? 'VERIFICATA' : 'FAKE NEWS';
    els.revealOrigin.textContent = entry.origin;
    els.revealArt.innerHTML = ART_ICONS[entry.icon] || ART_ICONS.newspaper;
    els.revealHeadline.textContent = entry.headline;
    els.revealLabel.textContent = `${entry.category} · ${entry.label}`;
    els.revealFact.textContent = entry.fact;

    if (entry.featured && entry.bonusQuip) {
      els.revealBonus.classList.remove('is-hidden');
      els.revealBonusTag.textContent = entry.bonusTag || 'CASO LEGGENDARIO!';
      els.revealBonusText.textContent = entry.bonusQuip;
    } else {
      els.revealBonus.classList.add('is-hidden');
      els.revealBonusText.textContent = '';
    }

    els.revealMeta.textContent = entry.meta;
    els.revealFooterLeft.textContent = isTrue
      ? 'EDIZIONE VERIFICATA · ARCHIVIO FACT-CHECK'
      : 'BUFALA SMASCHERATA · ARCHIVIO ANTI-FAKE';
    renderBarcode(entry.headline);

    if (tallySnapshot && (tallySnapshot.true + tallySnapshot.fake > 0)) {
      const tot = tallySnapshot.true + tallySnapshot.fake;
      const tPct = Math.round((tallySnapshot.true / tot) * 100);
      els.revealTallySummary.classList.remove('is-hidden');
      els.revealTallySummary.textContent = `MANI: ${tallySnapshot.true} VERA (${tPct}%) · ${tallySnapshot.fake} FAKE (${100 - tPct}%)`;
    } else {
      els.revealTallySummary.classList.add('is-hidden');
      els.revealTallySummary.textContent = '';
    }

    const showManualGrade = state.prefs.mode === 'hands' && outcome === 'unscored';
    els.manualGradeRow.classList.toggle('is-hidden', !showManualGrade);
    els.btnMarkCorrect.classList.remove('is-picked');
    els.btnMarkWrong.classList.remove('is-picked');

    els.btnNextLabel.textContent = state.index === state.deck.length - 1
      ? 'VEDI IL VERDETTO FINALE'
      : 'PROSSIMA NOTIZIA';

    triggerRevealEffects(entry);
  }

  function gradeCurrent(outcome) {
    if (state.phase !== 'reveal') return;
    const record = state.history[state.index];
    if (!record) return;
    record.outcome = outcome;
    record.guess = outcome === 'correct' ? record.entry.type : (record.entry.type === 'true' ? 'fake' : 'true');

    els.btnMarkCorrect.classList.toggle('is-picked', outcome === 'correct');
    els.btnMarkWrong.classList.toggle('is-picked', outcome === 'wrong');

    const kindText = record.entry.type === 'true' ? 'È UNA NOTIZIA VERA!' : 'È UNA FAKE NEWS!';
    els.verdictBanner.className = `verdict-banner ${outcome === 'correct' ? 'is-correct' : 'is-wrong'}`;
    els.verdictBanner.textContent = outcome === 'correct'
      ? `✓ LA SALA HA INDOVINATO! ${kindText}`
      : `✗ FREGATI! ${kindText}`;

    SOUND.playOutcome(outcome === 'correct');
    updateHudScore();
  }

  function nextQuestion() {
    if (state.phase !== 'reveal') return;
    SOUND.playClick();
    if (state.index >= state.deck.length - 1) {
      showSummary();
    } else {
      state.index += 1;
      showQuestion();
    }
  }

  function showSummary() {
    stopTimer();
    setActiveScreen('summary');

    const total = state.deck.length;
    const scored = state.history.filter((h) => h.outcome === 'correct' || h.outcome === 'wrong');
    const correct = state.history.filter((h) => h.outcome === 'correct').length;

    if (scored.length === 0) {
      els.summaryScore.textContent = `${total} / ${total}`;
      els.summaryPct.textContent = 'LIVE';
      els.summaryRank.textContent = 'EDIZIONE COMPLETATA!';
      els.summarySubtitle.textContent = 'Round giocato in modalità alzata di mano pura senza registrazione punteggio.';
      els.summaryNote.textContent = 'Suggerimento: clicca VERA o FAKE NEWS (o i tasti ← / →) per tenere il punteggio della sala.';
      SOUND.playFanfare(true);
    } else {
      const pct = Math.round((correct / scored.length) * 100);
      const rank = DATA.ranks.find((r) => pct >= r.min && pct <= r.max) || DATA.ranks[0];
      els.summaryScore.textContent = `${correct} / ${scored.length}`;
      els.summaryPct.textContent = `${pct}%`;
      els.summaryRank.textContent = rank.title;
      els.summarySubtitle.textContent = rank.subtitle;
      els.summaryNote.textContent = scored.length < total
        ? `Valutate ${scored.length} notizie su ${total}.`
        : `Tutte le ${total} notizie valutate.`;
      SOUND.playFanfare(pct >= 60);
    }

    state.summaryFilter = 'all';
    document.querySelectorAll('.summary-filter-row .chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.getAttribute('data-filter') === 'all');
    });
    renderSummaryList();
  }

  function renderSummaryList() {
    els.summaryList.textContent = '';
    const items = state.history.filter((h) => {
      if (state.summaryFilter === 'true') return h.entry.type === 'true';
      if (state.summaryFilter === 'fake') return h.entry.type === 'fake';
      if (state.summaryFilter === 'wrong') return h.outcome === 'wrong';
      return true;
    });

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.color = '#b2afa5';
      empty.style.fontFamily = 'var(--font-mono)';
      empty.textContent = 'Nessuna notizia in questo filtro.';
      els.summaryList.appendChild(empty);
      return;
    }

    items.forEach((h) => {
      const card = document.createElement('div');
      card.className = `summary-item is-${h.entry.type}`;

      const top = document.createElement('div');
      top.className = 'summary-item-top';

      const word = document.createElement('span');
      word.className = 'summary-item-word';
      word.textContent = h.entry.headline;

      const mark = document.createElement('span');
      if (h.outcome === 'correct') {
        mark.className = 'summary-item-mark ok';
        mark.textContent = '✓ OK';
      } else if (h.outcome === 'wrong') {
        mark.className = 'summary-item-mark ko';
        mark.textContent = '✗ KO';
      } else {
        mark.className = 'summary-item-mark skip';
        mark.textContent = '—';
      }

      top.appendChild(word);
      top.appendChild(mark);

      const typeEl = document.createElement('div');
      typeEl.className = 'summary-item-type';
      typeEl.textContent = h.entry.type === 'true'
        ? `VERA · ${h.entry.origin}`
        : `FAKE NEWS · ${h.entry.origin}`;

      const labelEl = document.createElement('div');
      labelEl.className = 'summary-item-label';
      labelEl.textContent = h.entry.label;

      card.appendChild(top);
      card.appendChild(typeEl);
      card.appendChild(labelEl);
      els.summaryList.appendChild(card);
    });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function toggleBlackout(force) {
    const next = typeof force === 'boolean' ? force : !els.blackout.classList.contains('is-open');
    els.blackout.classList.toggle('is-open', next);
    els.blackout.setAttribute('aria-hidden', String(!next));
    SOUND.setMuzakSuspense(next);
  }

  function toggleShortcuts(force) {
    const next = typeof force === 'boolean' ? force : !els.shortcutsModal.classList.contains('is-open');
    els.shortcutsModal.classList.toggle('is-open', next);
    els.shortcutsModal.setAttribute('aria-hidden', String(!next));
  }

  function toggleSound() {
    state.prefs.sound = !state.prefs.sound;
    savePrefs();
    syncSoundUI();
    if (state.prefs.sound) {
      SOUND.playClick();
      if (state.prefs.music) SOUND.startMuzak();
    }
  }

  function toggleMusic() {
    state.prefs.music = !state.prefs.music;
    savePrefs();
    syncSoundUI();
    if (state.prefs.sound) {
      SOUND.ensure();
      SOUND.playClick();
      if (state.prefs.music) {
        SOUND.startMuzak();
        if (state.phase === 'reveal') {
          const entry = state.deck[state.index];
          if (entry && entry.type === 'fake') SOUND.cutMuzakForFake();
        }
      }
    }
  }

  function toggleStyle() {
    state.prefs.tabloidStyle = !state.prefs.tabloidStyle;
    savePrefs();
    syncIntroChips();
    SOUND.playClick();
  }

  /* ===================== EVENTI ===================== */
  document.querySelectorAll('.chip[data-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const opt = btn.getAttribute('data-option');
      const val = btn.getAttribute('data-value');
      if (opt === 'count') state.prefs.count = Number(val);
      else if (opt === 'tabloidStyle') state.prefs.tabloidStyle = val === 'true';
      else state.prefs[opt] = val;
      const maxForDiff = state.prefs.difficulty === 'mixed' ? 68 : 34;
      if (state.prefs.count > maxForDiff) state.prefs.count = maxForDiff;
      savePrefs();
      syncIntroChips();
      SOUND.playClick();
    });
  });

  els.btnStart.addEventListener('click', () => startRound());
  els.btnIntroMusic.addEventListener('click', toggleMusic);
  els.btnIntroSound.addEventListener('click', toggleSound);
  els.btnIntroShortcuts.addEventListener('click', () => toggleShortcuts(true));

  els.btnVoteTrue.addEventListener('click', () => reveal('true', state.tallyOpen ? { ...state.tally } : null));
  els.btnVoteFake.addEventListener('click', () => reveal('fake', state.tallyOpen ? { ...state.tally } : null));
  els.btnRevealNeutral.addEventListener('click', () => reveal(null, state.tallyOpen ? { ...state.tally } : null));

  document.querySelectorAll('[data-tally]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const side = btn.getAttribute('data-tally');
      const delta = Number(btn.getAttribute('data-delta'));
      state.tally[side] = Math.max(0, state.tally[side] + delta);
      renderTally();
      SOUND.playClick();
    });
  });

  els.btnTallyReset.addEventListener('click', () => {
    resetTally();
    SOUND.playClick();
  });

  els.btnTallyCommit.addEventListener('click', () => {
    const t = state.tally.true;
    const f = state.tally.fake;
    const guess = t === f ? null : (t > f ? 'true' : 'fake');
    reveal(guess, { true: t, fake: f });
  });

  els.btnHandsToggle.addEventListener('click', () => setTallyOpen(!state.tallyOpen));
  els.btnTimer.addEventListener('click', toggleTimer);
  els.btnFont.addEventListener('click', toggleStyle);
  els.btnBlackout.addEventListener('click', () => toggleBlackout());
  els.btnMusic.addEventListener('click', toggleMusic);
  els.btnSound.addEventListener('click', toggleSound);
  els.btnFullscreen.addEventListener('click', toggleFullscreen);
  els.btnShortcuts.addEventListener('click', () => toggleShortcuts(true));
  els.btnQuit.addEventListener('click', () => {
    stopTimer();
    setActiveScreen('intro');
    SOUND.resumeMuzakSoftly();
    syncIntroChips();
  });

  els.btnMarkCorrect.addEventListener('click', () => gradeCurrent('correct'));
  els.btnMarkWrong.addEventListener('click', () => gradeCurrent('wrong'));
  els.btnReplaySound.addEventListener('click', () => {
    const entry = state.deck[state.index];
    if (!entry) return;
    if (entry.type === 'true') SOUND.playTrueReveal();
    else if (entry.customAudio) SOUND.playCustomOrFakeReveal(entry.customAudio);
    else SOUND.playFakeReveal();
  });
  els.btnNext.addEventListener('click', nextQuestion);

  els.btnPlayAgain.addEventListener('click', () => startRound());
  els.btnReplaySame.addEventListener('click', () => startRound(state.deck));
  els.btnBackMenu.addEventListener('click', () => {
    setActiveScreen('intro');
    SOUND.resumeMuzakSoftly();
    syncIntroChips();
  });

  document.querySelectorAll('.summary-filter-row .chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.summaryFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('.summary-filter-row .chip').forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
      });
      renderSummaryList();
      SOUND.playClick();
    });
  });

  els.blackout.addEventListener('click', () => toggleBlackout(false));
  els.btnCloseShortcuts.addEventListener('click', () => toggleShortcuts(false));
  els.shortcutsModal.addEventListener('click', (e) => {
    if (e.target === els.shortcutsModal) toggleShortcuts(false);
  });

  /* Scorciatoie da tastiera per il presentatore */
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();

    if (key === 'escape') {
      if (els.blackout.classList.contains('is-open')) {
        toggleBlackout(false);
        return;
      }
      if (els.shortcutsModal.classList.contains('is-open')) {
        toggleShortcuts(false);
        return;
      }
      return;
    }

    if (key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      toggleShortcuts();
      return;
    }

    if (key === 'b' && (state.phase === 'question' || state.phase === 'reveal')) {
      e.preventDefault();
      toggleBlackout();
      return;
    }

    if (els.blackout.classList.contains('is-open') || els.shortcutsModal.classList.contains('is-open')) {
      return;
    }

    if (key === 'f') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    if (key === 's') {
      e.preventDefault();
      toggleSound();
      return;
    }

    if (key === 'l') {
      e.preventDefault();
      toggleMusic();
      return;
    }

    if (key === 'j') {
      e.preventDefault();
      SOUND.triggerFakeIntrusion();
      return;
    }

    if (key === 'g') {
      e.preventDefault();
      toggleStyle();
      return;
    }

    if (state.phase === 'question') {
      if (key === 'arrowleft' || key === 'a' || key === '1') {
        e.preventDefault();
        reveal('true', state.tallyOpen ? { ...state.tally } : null);
      } else if (key === 'arrowright' || key === 'd' || key === '2') {
        e.preventDefault();
        reveal('fake', state.tallyOpen ? { ...state.tally } : null);
      } else if (key === ' ' || key === 'enter') {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        reveal(null, state.tallyOpen ? { ...state.tally } : null);
      } else if (key === 't') {
        e.preventDefault();
        toggleTimer();
      } else if (key === 'm' && state.prefs.mode === 'hands') {
        e.preventDefault();
        setTallyOpen(!state.tallyOpen);
      }
    } else if (state.phase === 'reveal') {
      if (key === ' ' || key === 'enter') {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
        e.preventDefault();
        nextQuestion();
      } else if (key === 'r') {
        e.preventDefault();
        const entry = state.deck[state.index];
        if (entry) {
          if (entry.type === 'true') SOUND.playTrueReveal();
          else if (entry.customAudio) SOUND.playCustomOrFakeReveal(entry.customAudio);
          else SOUND.playFakeReveal();
        }
      } else if (key === 'c' && !els.manualGradeRow.classList.contains('is-hidden')) {
        e.preventDefault();
        gradeCurrent('correct');
      } else if (key === 'x' && !els.manualGradeRow.classList.contains('is-hidden')) {
        e.preventDefault();
        gradeCurrent('wrong');
      }
    }
  });

  /* Effetto sorpresa visivo quando irrompe un FLASH FAKE nel Jazz da Edicola */
  SOUND.setIntrusionCallback((label, dur) => {
    if (state.toastTimeout) clearTimeout(state.toastTimeout);
    els.intrusionToastText.textContent = `FLASH DI REDAZIONE · ${label}`;
    els.intrusionToast.classList.remove('is-hidden');
    state.toastTimeout = setTimeout(() => {
      els.intrusionToast.classList.add('is-hidden');
      state.toastTimeout = null;
    }, Math.max(1800, Math.round(dur * 1000)));

    if (els.body.classList.contains('intrusion-hit')) return;
    els.revealFlash.className = 'reveal-flash';
    void els.revealFlash.offsetWidth;
    els.revealFlash.classList.add('flash-fake');
    els.body.classList.add('intrusion-hit', 'shake-fake');
    setTimeout(() => {
      els.body.classList.remove('intrusion-hit', 'shake-fake');
    }, 380);
  });

  /* Avvia il Jazz da Edicola alla prima interazione utente (policy autoplay browser) */
  function unlockMuzakOnce() {
    if (state.prefs.sound && state.prefs.music) {
      SOUND.startMuzak();
    }
    window.removeEventListener('pointerdown', unlockMuzakOnce);
    window.removeEventListener('keydown', unlockMuzakOnce);
  }
  window.addEventListener('pointerdown', unlockMuzakOnce, { passive: true });
  window.addEventListener('keydown', unlockMuzakOnce, { passive: true });

  /* Evita che un clic col mouse lasci il focus sul pulsante bloccando Spazio/Invio */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (btn && e.detail > 0) {
      btn.blur();
    }
  });

  /* Avvio app & registrazione Service Worker (solo su http/https, mai errori via file://) */
  loadPrefs();
  syncIntroChips();
  setActiveScreen('intro');

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
    });
  }
})();

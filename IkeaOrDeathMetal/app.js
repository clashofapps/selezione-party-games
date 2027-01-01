/* IKEA o Death Metal — Logica di gioco per alzata di mano, 100% offline */
(function () {
  'use strict';

  const DATA = window.IODM_DATA;
  const SOUND = window.IODM_SOUND;
  const STORAGE_KEY = 'ikea-or-death-prefs-v1';

  /* Icone SVG inline per le card di rivelazione (blueprint IKEA & emblemi Metal) */
  const ART_ICONS = {
    sofa: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="16" y="46" width="88" height="32" rx="6"/><rect x="10" y="58" width="16" height="28" rx="4"/><rect x="94" y="58" width="16" height="28" rx="4"/><path d="M26 78v14M94 78v14M60 46v32M26 46v-10a8 8 0 0 1 8-8h52a8 8 0 0 1 8 8v10"/></svg>',
    chair: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M36 22h48v44H36z"/><path d="M28 66h64v14H28z"/><path d="M36 80l-6 24M84 80l6 24M28 52h8M84 52h8"/></svg>',
    table: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="12" y="34" width="96" height="14" rx="2"/><path d="M24 48v50M96 48v50M24 72h72"/></svg>',
    shelf: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="20" y="14" width="80" height="92"/><path d="M60 14v92M20 45h80M20 76h80"/></svg>',
    storage: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="20" y="18" width="80" height="82"/><path d="M20 46h80M20 74h80M52 32h16M52 60h16M52 87h16M28 100v8M92 100v8"/></svg>',
    bed: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M16 42v54M104 60v36M16 74h88M16 58h24a10 10 0 0 1 10 10v6H16z"/><rect x="56" y="60" width="44" height="14" rx="3"/></svg>',
    cart: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M26 24v64M94 24v64"/><rect x="26" y="30" width="68" height="14"/><rect x="26" y="54" width="68" height="14"/><rect x="26" y="76" width="68" height="12"/><circle cx="34" cy="96" r="7"/><circle cx="86" cy="96" r="7"/></svg>',
    box: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><rect x="18" y="34" width="84" height="14"/><rect x="24" y="48" width="72" height="50"/><rect x="46" y="62" width="28" height="10" rx="4"/></svg>',
    plush: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="34" cy="34" r="12"/><circle cx="86" cy="34" r="12"/><circle cx="60" cy="60" r="30"/><circle cx="50" cy="54" r="2.5" fill="currentColor"/><circle cx="70" cy="54" r="2.5" fill="currentColor"/><ellipse cx="60" cy="68" rx="10" ry="7"/><path d="M40 86c-8 10-4 20 8 20h24c12 0 16-10 8-20"/></svg>',
    bowl: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M18 50h84c0 28-18 44-42 44S18 78 18 50z"/><path d="M42 94h36M32 34c0-8 8-8 8-16M58 34c0-8 8-8 8-16M84 34c0-8 8-8 8-16"/></svg>',
    lamp: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><polygon points="34,20 86,20 98,58 22,58"/><path d="M60 58v40M38 98h44M60 58v10"/></svg>',
    lantern: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M48 22a12 12 0 0 1 24 0"/><polygon points="32,34 88,34 78,96 42,96"/><path d="M60 34v62M42 64h36M56 54c0-8 8-10 4-14 8 4 8 14 0 18"/></svg>',
    cutlery: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M38 22v26M30 22v20a8 8 0 0 0 16 0V22M38 48v52"/><path d="M80 22c10 0 14 14 14 26 0 10-6 18-14 18s-14-8-14-18c0-12 4-26 14-26zM80 66v34"/></svg>',
    skull: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"><path d="M60 16c-24 0-38 16-38 38 0 15 8 24 14 29v17h48V83c6-5 14-14 14-29 0-22-14-38-38-38z"/><circle cx="44" cy="54" r="9" fill="currentColor"/><circle cx="76" cy="54" r="9" fill="currentColor"/><polygon points="60,64 54,76 66,76" fill="currentColor"/><path d="M48 88v12M60 88v12M72 88v12"/></svg>',
    horns: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M34 62V26a6 6 0 0 1 12 0v28"/><path d="M46 54V42a6 6 0 0 1 12 0v14"/><path d="M58 54V42a6 6 0 0 1 12 0v14"/><path d="M70 54V26a6 6 0 0 1 12 0v42c0 20-12 34-26 34s-22-12-22-26V62"/><path d="M34 62h28"/></svg>',
    lightning: '<svg viewBox="0 0 120 120" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><polygon points="68,12 28,66 56,66 44,108 92,50 62,50"/></svg>',
    vinyl: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5"><circle cx="60" cy="60" r="44"/><circle cx="60" cy="60" r="30" stroke-dasharray="6 7"/><circle cx="60" cy="60" r="14"/><circle cx="60" cy="60" r="4" fill="currentColor"/></svg>',
    axe: '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 18v84"/><path d="M60 32c18-10 34-12 40 2-6 14-22 14-40 24"/><path d="M60 32c-18-10-34-12-40 2 6 14 22 14 40 24"/></svg>'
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
    difficultyTag: document.getElementById('difficulty-tag'),
    mysteryWord: document.getElementById('mystery-word'),
    btnVoteIkea: document.getElementById('btn-vote-ikea'),
    btnVoteMetal: document.getElementById('btn-vote-metal'),
    handsRevealRow: document.getElementById('hands-reveal-row'),
    btnRevealNeutral: document.getElementById('btn-reveal-neutral'),

    handTallyPanel: document.getElementById('hand-tally-panel'),
    tallyIkeaCount: document.getElementById('tally-ikea-count'),
    tallyMetalCount: document.getElementById('tally-metal-count'),
    tallyBarIkea: document.getElementById('tally-bar-ikea'),
    tallyBarMetal: document.getElementById('tally-bar-metal'),
    tallyIkeaPct: document.getElementById('tally-ikea-pct'),
    tallyMetalPct: document.getElementById('tally-metal-pct'),
    btnTallyCommit: document.getElementById('btn-tally-commit'),
    btnTallyReset: document.getElementById('btn-tally-reset'),

    verdictBanner: document.getElementById('verdict-banner'),
    revealCard: document.getElementById('reveal-card'),
    revealBadge: document.getElementById('reveal-badge'),
    revealOrigin: document.getElementById('reveal-origin'),
    revealArt: document.getElementById('reveal-art'),
    revealWord: document.getElementById('reveal-word'),
    revealLabel: document.getElementById('reveal-label'),
    revealFact: document.getElementById('reveal-fact'),
    revealNanowar: document.getElementById('reveal-nanowar'),
    revealNanowarText: document.getElementById('reveal-nanowar-text'),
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
      brutalFont: false,
      sound: true,
      music: true
    },
    deck: [],
    index: 0,
    phase: 'intro', // 'intro' | 'question' | 'reveal' | 'summary'
    history: [],    // { entry, guess, outcome: 'correct' | 'wrong' | 'unscored', tally }
    tally: { ikea: 0, metal: 0 },
    tallyOpen: false,
    timerId: null,
    timerRemaining: 10000,
    timerDuration: 10000,
    lastTickSec: 10,
    summaryFilter: 'all'
  };

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if ([10, 16, 20, 30, 68].includes(saved.count)) state.prefs.count = saved.count;
      if (['mixed', 'classic', 'hard'].includes(saved.difficulty)) state.prefs.difficulty = saved.difficulty;
      if (['hands', 'solo'].includes(saved.mode)) state.prefs.mode = saved.mode;
      if (typeof saved.brutalFont === 'boolean') state.prefs.brutalFont = saved.brutalFont;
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

  /* Costruisce un mazzo bilanciato tra IKEA e Death Metal senza ripetizioni.
   * I mobili IKEA citati dai Nanowar in "Valhalleluja" sono sempre inclusi (mescolati a caso). */
  function buildDeck() {
    const diff = state.prefs.difficulty;
    const pool = DATA.entries.filter((item) => diff === 'mixed' || item.difficulty === diff);
    const ikeaPool = pool.filter((item) => item.type === 'ikea');
    const ikeaNanowar = shuffle(ikeaPool.filter((item) => item.nanowar));
    const ikeaOthers = shuffle(ikeaPool.filter((item) => !item.nanowar));
    const ikea = ikeaNanowar.concat(ikeaOthers);
    const metal = shuffle(pool.filter((item) => item.type === 'metal'));

    const maxAvailable = Math.min(state.prefs.count, ikea.length + metal.length);
    const half = Math.floor(maxAvailable / 2);
    const picked = shuffle(
      ikea.slice(0, half).concat(metal.slice(0, maxAvailable - half))
    );

    // Evita lunghe serie consecutive tutte uguali (max 2 uguali di fila se possibile)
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
    // Se si sceglie Classic o Hard il pool ha 34 voci: limita visivamente i bottoni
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
    }
    syncSoundUI();
    syncFontUI();
  }

  function syncSoundUI() {
    SOUND.setEnabled(state.prefs.sound);
    SOUND.setMusicEnabled(state.prefs.music);
    const musicActive = state.prefs.sound && state.prefs.music;
    els.btnIntroSound.textContent = state.prefs.sound ? 'Audio: ON' : 'Audio: OFF';
    els.btnIntroMusic.textContent = state.prefs.music ? 'Café Jazz: ON' : 'Café Jazz: OFF';
    els.btnIntroMusic.style.opacity = state.prefs.sound ? '1' : '0.45';
    els.iconSoundOn.classList.toggle('is-hidden', !state.prefs.sound);
    els.iconSoundOff.classList.toggle('is-hidden', state.prefs.sound);
    els.btnSound.classList.toggle('is-active', false);
    els.btnMusic.classList.toggle('is-active', musicActive);
    els.btnMusic.setAttribute('aria-pressed', String(state.prefs.music));
  }

  function syncFontUI() {
    els.mysteryWord.classList.toggle('is-brutal', state.prefs.brutalFont);
    els.btnFont.classList.toggle('is-active', state.prefs.brutalFont);
  }

  function setActiveScreen(name) {
    state.phase = name;
    els.screenIntro.classList.toggle('is-active', name === 'intro');
    els.screenGame.classList.toggle('is-active', name === 'game' || name === 'question' || name === 'reveal');
    els.screenSummary.classList.toggle('is-active', name === 'summary');

    els.screenIntro.setAttribute('aria-hidden', name !== 'intro');
    els.screenGame.setAttribute('aria-hidden', !(name === 'question' || name === 'reveal'));
    els.screenSummary.setAttribute('aria-hidden', name !== 'summary');

    if (name === 'intro' || name === 'summary' || name === 'question') {
      els.body.classList.remove('state-reveal-ikea', 'state-reveal-metal');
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
    state.tally.ikea = 0;
    state.tally.metal = 0;
    renderTally();
  }

  function renderTally() {
    const i = state.tally.ikea;
    const m = state.tally.metal;
    const total = i + m;
    const iPct = total === 0 ? 0 : Math.round((i / total) * 100);
    const mPct = total === 0 ? 0 : 100 - iPct;
    els.tallyIkeaCount.textContent = String(i);
    els.tallyMetalCount.textContent = String(m);
    els.tallyBarIkea.style.width = total === 0 ? '50%' : `${iPct}%`;
    els.tallyBarMetal.style.width = total === 0 ? '50%' : `${mPct}%`;
    els.tallyIkeaPct.textContent = `${i} ${i === 1 ? 'mano' : 'mani'} · ${iPct}%`;
    els.tallyMetalPct.textContent = `${m} ${m === 1 ? 'mano' : 'mani'} · ${mPct}%`;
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

    els.cueBadge.textContent = state.prefs.mode === 'hands' ? 'ALZATE LA MANO' : 'COSA È?';
    const diffNames = { mixed: 'MISTA', classic: 'CLASSICA', hard: 'DIFFICILE' };
    els.difficultyTag.textContent = `${diffNames[state.prefs.difficulty]} · ${entry.difficulty === 'hard' ? 'TRAPPOLA' : 'ICONICO'}`;

    // Ri-avvia animazione pop sulla parola
    els.mysteryWord.style.animation = 'none';
    void els.mysteryWord.offsetWidth;
    els.mysteryWord.style.animation = '';
    els.mysteryWord.textContent = entry.name;
    syncFontUI();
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
    const colors = type === 'ikea'
      ? ['#FFDB00', '#FFFFFF', '#4FA8FF', '#FFDB00']
      : ['#D11A2A', '#FF4D5E', '#F4F1EA', '#7A0D18'];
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
      p.style.height = `${type === 'ikea' ? 8 + Math.random() * 10 : 4 + Math.random() * 14}px`;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 520}deg`);
      els.particles.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  }

  function triggerRevealEffects(type) {
    els.revealFlash.className = 'reveal-flash';
    void els.revealFlash.offsetWidth;
    els.revealFlash.classList.add(type === 'ikea' ? 'flash-ikea' : 'flash-metal');

    if (type === 'ikea') {
      SOUND.playIkeaReveal();
    } else {
      SOUND.playMetalReveal();
      els.screenGame.classList.remove('shake-metal');
      void els.screenGame.offsetWidth;
      els.screenGame.classList.add('shake-metal');
    }
    spawnParticles(type);
  }

  function reveal(guess, tallySnapshot) {
    if (state.phase !== 'question') return;
    stopTimer();

    const entry = state.deck[state.index];
    const isIkea = entry.type === 'ikea';
    const hasGuess = guess === 'ikea' || guess === 'metal';
    const outcome = hasGuess ? (guess === entry.type ? 'correct' : 'wrong') : 'unscored';

    const record = {
      entry,
      guess: hasGuess ? guess : null,
      outcome,
      tally: tallySnapshot || null
    };
    state.history[state.index] = record;

    setActiveScreen('reveal');
    els.body.classList.remove('state-reveal-ikea', 'state-reveal-metal');
    els.body.classList.add(isIkea ? 'state-reveal-ikea' : 'state-reveal-metal');

    els.phaseQuestion.classList.remove('is-active');
    els.phaseReveal.classList.add('is-active');

    els.progressFill.style.width = `${((state.index + 1) / state.deck.length) * 100}%`;
    updateHudScore();

    // Banner esito
    els.verdictBanner.className = 'verdict-banner';
    const kindText = isIkea ? 'È UN MOBILE IKEA!' : 'È UNA BAND METAL!';
    if (outcome === 'correct') {
      els.verdictBanner.classList.add('is-correct');
      els.verdictBanner.textContent = `✓ ${state.prefs.mode === 'hands' ? 'LA SALA HA INDOVINATO' : 'ESATTO'}! ${kindText}`;
    } else if (outcome === 'wrong') {
      els.verdictBanner.classList.add('is-wrong');
      els.verdictBanner.textContent = `✗ FREGATI! ${kindText}`;
    } else {
      els.verdictBanner.classList.add(isIkea ? 'is-neutral-ikea' : 'is-neutral-metal');
      els.verdictBanner.textContent = kindText;
    }

    // Card di rivelazione
    els.revealCard.className = `reveal-card ${isIkea ? 'is-ikea' : 'is-metal'}`;
    els.revealBadge.textContent = isIkea ? 'IKEA' : 'DEATH METAL';
    els.revealOrigin.textContent = entry.origin;
    els.revealArt.innerHTML = ART_ICONS[entry.icon] || ART_ICONS.shelf;
    els.revealWord.textContent = entry.name;
    els.revealLabel.textContent = entry.label;
    els.revealFact.textContent = entry.fact;
    if (entry.nanowar && entry.nanowarQuip) {
      els.revealNanowar.classList.remove('is-hidden');
      els.revealNanowarText.textContent = entry.nanowarQuip;
    } else {
      els.revealNanowar.classList.add('is-hidden');
      els.revealNanowarText.textContent = '';
    }
    els.revealMeta.textContent = entry.meta;
    els.revealFooterLeft.textContent = isIkea
      ? 'REPARTO ARREDO SVEDESE · MONTAGGIO CON BRUGOLA'
      : 'DISCOGRAFIA ESTREMA · VERIFICATO NEL CATALOGO';
    renderBarcode(entry.name);

    if (tallySnapshot && (tallySnapshot.ikea + tallySnapshot.metal > 0)) {
      const tot = tallySnapshot.ikea + tallySnapshot.metal;
      const iPct = Math.round((tallySnapshot.ikea / tot) * 100);
      els.revealTallySummary.classList.remove('is-hidden');
      els.revealTallySummary.textContent = `MANI: ${tallySnapshot.ikea} IKEA (${iPct}%) · ${tallySnapshot.metal} METAL (${100 - iPct}%)`;
    } else {
      els.revealTallySummary.classList.add('is-hidden');
      els.revealTallySummary.textContent = '';
    }

    // Se è stato rivelato senza voto, mostra i tasti rapidi per segnare se la sala ha indovinato
    const showManualGrade = state.prefs.mode === 'hands' && outcome === 'unscored';
    els.manualGradeRow.classList.toggle('is-hidden', !showManualGrade);
    els.btnMarkCorrect.classList.remove('is-picked');
    els.btnMarkWrong.classList.remove('is-picked');

    els.btnNextLabel.textContent = state.index === state.deck.length - 1
      ? 'VEDI IL VERDETTO FINALE'
      : 'PROSSIMA PAROLA';

    triggerRevealEffects(entry.type);
  }

  function gradeCurrent(outcome) {
    if (state.phase !== 'reveal') return;
    const record = state.history[state.index];
    if (!record) return;
    record.outcome = outcome;
    record.guess = outcome === 'correct' ? record.entry.type : (record.entry.type === 'ikea' ? 'metal' : 'ikea');

    els.btnMarkCorrect.classList.toggle('is-picked', outcome === 'correct');
    els.btnMarkWrong.classList.toggle('is-picked', outcome === 'wrong');

    const kindText = record.entry.type === 'ikea' ? 'È UN MOBILE IKEA!' : 'È UNA BAND METAL!';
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
      els.summaryRank.textContent = 'SHOW COMPLETATO!';
      els.summarySubtitle.textContent = 'Round giocato in modalità alzata di mano pura senza registrazione punteggio.';
      els.summaryNote.textContent = 'Suggerimento: clicca IKEA o DEATH METAL (o i tasti ← / →) per tenere il punteggio della sala.';
      SOUND.playFanfare(true);
    } else {
      const pct = Math.round((correct / scored.length) * 100);
      const rank = DATA.ranks.find((r) => pct >= r.min && pct <= r.max) || DATA.ranks[0];
      els.summaryScore.textContent = `${correct} / ${scored.length}`;
      els.summaryPct.textContent = `${pct}%`;
      els.summaryRank.textContent = rank.title;
      els.summarySubtitle.textContent = rank.subtitle;
      els.summaryNote.textContent = scored.length < total
        ? `Valutate ${scored.length} parole su ${total}.`
        : `Tutte le ${total} parole valutate.`;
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
      if (state.summaryFilter === 'ikea') return h.entry.type === 'ikea';
      if (state.summaryFilter === 'metal') return h.entry.type === 'metal';
      if (state.summaryFilter === 'wrong') return h.outcome === 'wrong';
      return true;
    });

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.color = '#b0ada3';
      empty.style.fontFamily = 'var(--font-mono)';
      empty.textContent = 'Nessuna parola in questo filtro.';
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
      word.textContent = h.entry.name;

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
      typeEl.textContent = h.entry.type === 'ikea' ? 'IKEA · Mobile' : `Death/Black Metal · ${h.entry.origin}`;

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
          if (entry && entry.type === 'metal') SOUND.cutMuzakForMetal();
        }
      }
    }
  }

  function toggleFont() {
    state.prefs.brutalFont = !state.prefs.brutalFont;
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
      else if (opt === 'brutalFont') state.prefs.brutalFont = val === 'true';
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

  els.btnVoteIkea.addEventListener('click', () => reveal('ikea', state.tallyOpen ? { ...state.tally } : null));
  els.btnVoteMetal.addEventListener('click', () => reveal('metal', state.tallyOpen ? { ...state.tally } : null));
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
    const i = state.tally.ikea;
    const m = state.tally.metal;
    const guess = i === m ? null : (i > m ? 'ikea' : 'metal');
    reveal(guess, { ikea: i, metal: m });
  });

  els.btnHandsToggle.addEventListener('click', () => setTallyOpen(!state.tallyOpen));
  els.btnTimer.addEventListener('click', toggleTimer);
  els.btnFont.addEventListener('click', toggleFont);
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
    if (entry.type === 'ikea') SOUND.playIkeaReveal();
    else SOUND.playMetalReveal();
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
      SOUND.triggerMetalIntrusion();
      return;
    }

    if (key === 'g') {
      e.preventDefault();
      toggleFont();
      return;
    }

    if (state.phase === 'question') {
      if (key === 'arrowleft' || key === 'a' || key === '1') {
        e.preventDefault();
        reveal('ikea', state.tallyOpen ? { ...state.tally } : null);
      } else if (key === 'arrowright' || key === 'd' || key === '2') {
        e.preventDefault();
        reveal('metal', state.tallyOpen ? { ...state.tally } : null);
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
          if (entry.type === 'ikea') SOUND.playIkeaReveal();
          else SOUND.playMetalReveal();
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

  /* Effetto sorpresa visivo quando irrompe il Death/Thrash a caso nel Café Jazz */
  SOUND.setIntrusionCallback(() => {
    if (els.body.classList.contains('intrusion-hit')) return;
    els.revealFlash.className = 'reveal-flash';
    void els.revealFlash.offsetWidth;
    els.revealFlash.classList.add('flash-metal');
    els.body.classList.add('intrusion-hit', 'shake-metal');
    setTimeout(() => {
      els.body.classList.remove('intrusion-hit', 'shake-metal');
    }, 380);
  });

  /* Avvia la muzak da showroom alla prima interazione utente (policy autoplay browser) */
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

/* Motore audio offline:
 * - Sous-fond Jazz da Edicola: "./audio/cafe-jazz.mp3" ("BossaBossa" — Kevin MacLeod, CC BY 4.0)
 * - Chime broadcast cristallino per le notizie VERE (abbassa dolcemente il jazz)
 * - 5 stinger drammatici Web Audio multistrato (ottoni synth, sirena alert, tape-stop + buzzer,
 *   boom tabloid, accordo cospirazione) per i reveal FAKE NEWS e le intrusioni casuali 45–120s.
 * Esportato su window.FOTN_SOUND per funzionare anche aprendo index.html via file:// senza server.
 */
(function () {
  const CAFE_TARGET_ON = 0.46;
  const CAFE_TARGET_DUCK = 0.14;
  const CAFE_LOOP_END = 161.2;

  const FAKE_STINGERS = [
    { key: 'breakingBrass', label: 'ULTIM’ORA BRASS', dur: 2.3 },
    { key: 'redAlert', label: 'ALLERTA ROSSA', dur: 2.2 },
    { key: 'tapeBuzzer', label: 'SCRATCH & BUZZER', dur: 2.1 },
    { key: 'tabloidBoom', label: 'BOOM TABLOID', dur: 2.4 },
    { key: 'conspiracyChord', label: 'DOSSIER MISTERIOSO', dur: 2.5 }
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
      this.reverbBuffer = null;
      this.enabled = true;
      this.musicEnabled = true;

      // Traccia reale CC BY 4.0 (MP3 locale)
      this.cafe = new Audio();
      this.cafe.src = './audio/cafe-jazz.mp3';
      this.cafe.preload = 'auto';
      this.cafe.loop = true;
      this.cafe.volume = 0;
      this.cafe.playsInline = true;

      this.audioUnlocked = false;
      this.cafeFadeInterval = null;
      this.musicDuckTimeout = null;
      this.musicRunning = false;
      this.musicMode = 'muted'; // 'on' | 'duck' | 'muted' | 'cut'
      this.lastStingerIdx = -1;
      this.activeCustom = null;
      this.customFadeInterval = null;

      // Intrusioni casuali 45–120s
      this.intrusionTimer = null;
      this.intrusionEndTimeout = null;
      this.intrusionActive = false;
      this.onIntrusion = null;

      this.cafe.addEventListener('timeupdate', () => {
        if (this.cafe.currentTime >= CAFE_LOOP_END) {
          this.cafe.currentTime = 0.4;
        }
      });
    }

    ensure() {
      if (!this.enabled && !this.musicEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.buildBuffers(this.ctx);
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
      }
      return this.ctx;
    }

    buildBuffers(ctx) {
      // Rumore bianco per swoosh/click/scratch
      const noiseLen = Math.floor(ctx.sampleRate * 1.4);
      const nb = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = nb.getChannelData(0);
      for (let i = 0; i < noiseLen; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = nb;

      // Piccolo riverbero sintetico stereo da studio TV (~1.3s)
      const revLen = Math.floor(ctx.sampleRate * 1.3);
      const rb = ctx.createBuffer(2, revLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch += 1) {
        const chData = rb.getChannelData(ch);
        for (let i = 0; i < revLen; i += 1) {
          const decay = Math.pow(1 - i / revLen, 2.7);
          chData[i] = (Math.random() * 2 - 1) * decay;
        }
      }
      this.reverbBuffer = rb;
    }

    createReverbBus(ctx, wetAmount) {
      const input = ctx.createGain();
      const dry = ctx.createGain();
      dry.gain.value = 1;
      input.connect(dry);
      dry.connect(ctx.destination);

      if (this.reverbBuffer && wetAmount > 0) {
        const conv = ctx.createConvolver();
        conv.buffer = this.reverbBuffer;
        const wet = ctx.createGain();
        wet.gain.value = wetAmount;
        input.connect(conv);
        conv.connect(wet);
        wet.connect(ctx.destination);
      }
      return input;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.cancelIntrusion(false);
        this.stopActiveCustom(true);
        this.fadeCafeTo(0, 90);
      } else if (this.musicEnabled && this.musicRunning) {
        this.applyCurrentMusicMode();
        this.scheduleNextIntrusion();
      }
    }

    setMusicEnabled(flag) {
      this.musicEnabled = Boolean(flag);
      if (!this.musicEnabled) {
        this.stopMuzak();
      } else if (this.enabled && this.audioUnlocked) {
        this.startMuzak();
        this.applyCurrentMusicMode();
      }
    }

    fadeCafeTo(targetVol, durationMs, onDone) {
      if (this.cafeFadeInterval) {
        clearInterval(this.cafeFadeInterval);
        this.cafeFadeInterval = null;
      }
      const clampedTarget = Math.max(0, Math.min(1, targetVol));
      if (durationMs <= 20) {
        this.cafe.volume = clampedTarget;
        if (clampedTarget === 0 && (this.musicMode === 'cut' || this.musicMode === 'muted' || !this.enabled)) {
          this.cafe.pause();
        }
        if (onDone) onDone();
        return;
      }

      const startVol = this.cafe.volume;
      const startTime = Date.now();
      this.cafeFadeInterval = setInterval(() => {
        const t = Math.min(1, (Date.now() - startTime) / durationMs);
        this.cafe.volume = startVol + (clampedTarget - startVol) * t;
        if (t >= 1) {
          clearInterval(this.cafeFadeInterval);
          this.cafeFadeInterval = null;
          if (clampedTarget === 0 && (this.musicMode === 'cut' || this.musicMode === 'muted' || !this.enabled)) {
            this.cafe.pause();
          }
          if (onDone) onDone();
        }
      }, 25);
    }

    applyCurrentMusicMode() {
      if (!this.enabled || !this.musicEnabled) {
        this.fadeCafeTo(0, 120);
        return;
      }
      if (this.musicMode === 'on') {
        if (this.cafe.paused) this.cafe.play().catch(() => {});
        this.fadeCafeTo(CAFE_TARGET_ON, 380);
      } else if (this.musicMode === 'duck') {
        if (this.cafe.paused) this.cafe.play().catch(() => {});
        this.fadeCafeTo(CAFE_TARGET_DUCK, 180);
      } else if (this.musicMode === 'cut') {
        this.fadeCafeTo(0, 0);
        this.cafe.pause();
      } else {
        this.fadeCafeTo(0, 180);
      }
    }

    startMuzak() {
      if (!this.enabled || !this.musicEnabled) return;
      this.ensure();

      if (this.musicRunning) {
        if (this.musicMode === 'cut' || this.musicMode === 'muted') {
          this.musicMode = 'on';
          this.applyCurrentMusicMode();
        }
        return;
      }

      this.musicRunning = true;
      this.musicMode = 'on';
      this.cafe.volume = 0.02;
      this.cafe.play().catch(() => {});
      this.fadeCafeTo(CAFE_TARGET_ON, 650);
      this.scheduleNextIntrusion();
    }

    stopMuzak() {
      if (this.musicDuckTimeout) {
        clearTimeout(this.musicDuckTimeout);
        this.musicDuckTimeout = null;
      }
      this.cancelIntrusion(false);
      this.musicRunning = false;
      this.musicMode = 'muted';
      this.fadeCafeTo(0, 140);
    }

    duckMuzakForTrue() {
      this.cancelIntrusion(false);
      this.stopActiveCustom(false);
      if (this.musicDuckTimeout) clearTimeout(this.musicDuckTimeout);
      if (!this.musicRunning) return;
      this.musicMode = 'duck';
      this.applyCurrentMusicMode();
      this.musicDuckTimeout = setTimeout(() => {
        if (this.musicRunning && this.musicMode === 'duck') {
          this.musicMode = 'on';
          this.applyCurrentMusicMode();
          this.scheduleNextIntrusion();
        }
      }, 1100);
    }

    cutMuzakForFake() {
      this.cancelIntrusion(false);
      if (this.musicDuckTimeout) {
        clearTimeout(this.musicDuckTimeout);
        this.musicDuckTimeout = null;
      }
      this.musicMode = 'cut';
      this.applyCurrentMusicMode();
    }

    setMuzakSuspense(active) {
      if (!this.musicRunning || this.musicMode === 'cut') return;
      this.musicMode = active ? 'duck' : 'on';
      this.applyCurrentMusicMode();
      if (!active) this.scheduleNextIntrusion();
    }

    resumeMuzakSoftly() {
      this.stopActiveCustom(false);
      if (!this.enabled || !this.musicEnabled) return;
      if (!this.musicRunning) {
        this.startMuzak();
        return;
      }
      if (this.musicDuckTimeout) {
        clearTimeout(this.musicDuckTimeout);
        this.musicDuckTimeout = null;
      }
      this.musicMode = 'on';
      this.applyCurrentMusicMode();
      if (!this.intrusionActive) this.scheduleNextIntrusion();
    }

    /* ===================== INTRUSIONI CASUALI 45–120s ===================== */
    pickStinger(forcedIdx) {
      if (typeof forcedIdx === 'number' && forcedIdx >= 0 && forcedIdx < FAKE_STINGERS.length) {
        this.lastStingerIdx = forcedIdx;
        return FAKE_STINGERS[forcedIdx];
      }
      let idx = Math.floor(Math.random() * FAKE_STINGERS.length);
      if (idx === this.lastStingerIdx) idx = (idx + 1) % FAKE_STINGERS.length;
      this.lastStingerIdx = idx;
      return FAKE_STINGERS[idx];
    }

    setIntrusionCallback(fn) {
      this.onIntrusion = typeof fn === 'function' ? fn : null;
    }

    scheduleNextIntrusion() {
      if (this.intrusionTimer) clearTimeout(this.intrusionTimer);
      if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
      const delayMs = 45000 + Math.floor(Math.random() * 75001);
      this.intrusionTimer = setTimeout(() => {
        this.intrusionTimer = null;
        if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
        if (this.musicMode === 'on' && !this.intrusionActive) {
          this.triggerFakeIntrusion();
        } else {
          this.scheduleNextIntrusion();
        }
      }, delayMs);
    }

    cancelIntrusion(resumeMusic) {
      if (this.intrusionTimer) {
        clearTimeout(this.intrusionTimer);
        this.intrusionTimer = null;
      }
      if (this.intrusionEndTimeout) {
        clearTimeout(this.intrusionEndTimeout);
        this.intrusionEndTimeout = null;
      }
      this.intrusionActive = false;
      if (resumeMusic && this.musicRunning && this.enabled && this.musicEnabled) {
        this.musicMode = 'on';
        this.applyCurrentMusicMode();
        this.scheduleNextIntrusion();
      }
    }

    triggerFakeIntrusion(forcedIdx) {
      if (!this.enabled) return null;
      this.stopActiveCustom(true);
      const ctx = this.ensure();
      if (!ctx) return null;

      if (this.intrusionTimer) {
        clearTimeout(this.intrusionTimer);
        this.intrusionTimer = null;
      }
      if (this.intrusionEndTimeout) {
        clearTimeout(this.intrusionEndTimeout);
        this.intrusionEndTimeout = null;
      }

      const stinger = this.pickStinger(forcedIdx);
      const wasRunning = this.musicRunning && this.musicMode === 'on';
      this.intrusionActive = true;

      if (this.musicRunning) {
        this.musicMode = 'cut';
        this.applyCurrentMusicMode();
      }

      if (this.onIntrusion) {
        try { this.onIntrusion(stinger.label, stinger.dur); } catch (_) {}
      }

      this.playStingerByKey(stinger.key, 1.0);

      this.intrusionEndTimeout = setTimeout(() => {
        this.intrusionEndTimeout = null;
        this.intrusionActive = false;
        if (wasRunning && this.musicRunning && this.enabled && this.musicEnabled && this.musicMode === 'cut') {
          this.musicMode = 'on';
          this.applyCurrentMusicMode();
        }
        this.scheduleNextIntrusion();
      }, Math.round(stinger.dur * 1000) + 180);

      return stinger.label;
    }

    /* ===================== EFFETTI UI & CHIME VERA ===================== */
    playClick() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.04);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }

    playTick(urgent) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const freq = urgent ? 960 : 620;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.055);
      gain.gain.setValueAtTime(urgent ? 0.085 : 0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }

    playTimerEnd() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 330].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.14);
        gain.gain.setValueAtTime(0.11, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.26);
      });
    }

    /* Sigla broadcast cristallina & autorevole per notizia VERA */
    playTrueReveal() {
      this.duckMuzakForTrue();
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bus = this.createReverbBus(ctx, 0.28);

      const notes = [
        { f: 392.0, t: 0.0, d: 0.30 },  // G4
        { f: 493.88, t: 0.09, d: 0.32 }, // B4
        { f: 587.33, t: 0.18, d: 0.36 }, // D5
        { f: 783.99, t: 0.28, d: 0.72 }  // G5
      ];
      notes.forEach(({ f, t, d }) => {
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const gain = ctx.createGain();
        const og = ctx.createGain();
        osc.type = 'sine';
        over.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + t);
        over.frequency.setValueAtTime(f * 2, now + t);
        og.gain.setValueAtTime(0.10, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.14, now + t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
        osc.connect(gain);
        over.connect(og);
        og.connect(gain);
        gain.connect(bus);
        osc.start(now + t);
        over.start(now + t);
        osc.stop(now + t + d + 0.04);
        over.stop(now + t + d + 0.04);
      });

      // Caldo pad finale di conferma
      [196.0, 293.66].forEach((f) => {
        const pad = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const pg = ctx.createGain();
        pad.type = 'sawtooth';
        pad.frequency.setValueAtTime(f, now + 0.26);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(520, now + 0.26);
        pg.gain.setValueAtTime(0.001, now + 0.26);
        pg.gain.linearRampToValueAtTime(0.05, now + 0.34);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
        pad.connect(lp);
        lp.connect(pg);
        pg.connect(bus);
        pad.start(now + 0.26);
        pad.stop(now + 1.1);
      });
    }

    /* ===================== STINGER DRAMMATICI FAKE NEWS ===================== */
    playSubImpact(ctx, dest, start, f0, f1, dur, vol) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, f1), start + dur);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(start);
      osc.stop(start + dur + 0.04);
    }

    playNoiseBurst(ctx, dest, start, dur, filterType, freq0, freq1, q, vol) {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq0, start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, freq1), start + dur);
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(start);
      src.stop(start + dur + 0.05);
    }

    playBrassHit(ctx, dest, start, freqs, dur, vol) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(240, start);
      lp.frequency.exponentialRampToValueAtTime(2400, start + 0.045);
      lp.frequency.exponentialRampToValueAtTime(620, start + dur);
      lp.Q.value = 1.4;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, start);
      env.gain.linearRampToValueAtTime(vol, start + 0.022);
      env.gain.exponentialRampToValueAtTime(0.001, start + dur);

      lp.connect(env);
      env.connect(dest);

      freqs.forEach((f) => {
        [-7, 0, 7].forEach((det) => {
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(f, start);
          osc.detune.value = det;
          osc.connect(lp);
          osc.start(start);
          osc.stop(start + dur + 0.06);
        });
      });
    }

    playStingerByKey(key, scale) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bus = this.createReverbBus(ctx, 0.36);

      if (key === 'breakingBrass') {
        // Classico stacco TG d'emergenza: 3 colpi secchi + impatto grave
        this.playNoiseBurst(ctx, bus, now, 0.16, 'bandpass', 600, 2200, 1.5, 0.22 * scale);
        [0.0, 0.18, 0.36].forEach((offset, idx) => {
          const chord = idx === 2 ? [110, 155.56, 220, 261.63] : [130.81, 196.0];
          const dur = idx === 2 ? 1.55 : 0.16;
          this.playBrassHit(ctx, bus, now + offset, chord, dur, (idx === 2 ? 0.14 : 0.10) * scale);
          this.playSubImpact(ctx, bus, now + offset, 125, 38, idx === 2 ? 0.85 : 0.18, (idx === 2 ? 0.34 : 0.22) * scale);
        });
        return;
      }

      if (key === 'redAlert') {
        // Allerta rossa studio TV con doppia modulazione filtrata
        this.playSubImpact(ctx, bus, now, 150, 36, 0.65, 0.34 * scale);
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        bp.type = 'lowpass';
        bp.frequency.setValueAtTime(1650, now);
        bp.Q.value = 3.2;

        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);
        osc.frequency.exponentialRampToValueAtTime(460, now + 0.56);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.86);
        osc.frequency.exponentialRampToValueAtTime(220, now + 1.45);
        osc2.frequency.setValueAtTime(260, now);
        osc2.frequency.exponentialRampToValueAtTime(440, now + 0.28);
        osc2.frequency.exponentialRampToValueAtTime(230, now + 0.56);
        osc2.frequency.exponentialRampToValueAtTime(440, now + 0.86);
        osc2.frequency.exponentialRampToValueAtTime(110, now + 1.45);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14 * scale, now + 0.03);
        gain.gain.setValueAtTime(0.13 * scale, now + 0.88);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

        osc.connect(bp);
        osc2.connect(bp);
        bp.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc2.start(now);
        osc.stop(now + 1.7);
        osc2.stop(now + 1.7);
        return;
      }

      if (key === 'tapeBuzzer') {
        // Effetto arresto nastro + buzzer d'errore caldo
        this.playNoiseBurst(ctx, bus, now, 0.26, 'highpass', 1800, 500, 2.2, 0.18 * scale);
        const drop = ctx.createOscillator();
        const dg = ctx.createGain();
        drop.type = 'sawtooth';
        drop.frequency.setValueAtTime(620, now);
        drop.frequency.exponentialRampToValueAtTime(65, now + 0.26);
        dg.gain.setValueAtTime(0.10 * scale, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        drop.connect(dg);
        dg.connect(bus);
        drop.start(now);
        drop.stop(now + 0.3);

        // Doppio colpo buzzer grave stile quiz show
        [0.24, 0.52].forEach((offset, idx) => {
          const d = idx === 1 ? 0.92 : 0.24;
          this.playBrassHit(ctx, bus, now + offset, [98.0, 103.83, 146.83], d, 0.13 * scale);
          this.playSubImpact(ctx, bus, now + offset, 98, 42, d, 0.28 * scale);
        });
        return;
      }

      if (key === 'tabloidBoom') {
        // Impatto cinematografico da scoop scandalistico
        this.playNoiseBurst(ctx, bus, now, 0.55, 'lowpass', 3400, 280, 0.9, 0.26 * scale);
        this.playSubImpact(ctx, bus, now, 180, 32, 1.35, 0.42 * scale);
        this.playBrassHit(ctx, bus, now + 0.04, [73.42, 110.0, 138.59, 146.83], 1.75, 0.12 * scale);
        this.playNoiseBurst(ctx, bus, now + 0.02, 0.08, 'bandpass', 2400, 1200, 2, 0.18 * scale);
        return;
      }

      // conspiracyChord: accordo minore misterioso + impulsi telescrivente
      this.playSubImpact(ctx, bus, now, 110, 44, 1.4, 0.26 * scale);
      this.playBrassHit(ctx, bus, now, [110.0, 130.81, 155.56, 207.65], 1.95, 0.10 * scale);
      [0.05, 0.14, 0.23, 0.32, 0.41].forEach((t) => {
        this.playNoiseBurst(ctx, bus, now + t, 0.035, 'bandpass', 2800, 2400, 5.5, 0.13 * scale);
      });
    }

    stopActiveCustom(instant) {
      if (this.customFadeInterval) {
        clearInterval(this.customFadeInterval);
        this.customFadeInterval = null;
      }
      const track = this.activeCustom;
      if (!track) return;
      if (instant || track.volume <= 0.02) {
        track.pause();
        track.currentTime = 0;
        track.volume = 0;
        this.activeCustom = null;
        return;
      }
      const startVol = track.volume;
      const t0 = Date.now();
      this.customFadeInterval = setInterval(() => {
        const p = Math.min(1, (Date.now() - t0) / 180);
        track.volume = startVol * (1 - p);
        if (p >= 1) {
          clearInterval(this.customFadeInterval);
          this.customFadeInterval = null;
          track.pause();
          track.currentTime = 0;
          track.volume = 0;
          if (this.activeCustom === track) this.activeCustom = null;
        }
      }, 20);
    }

    playCustomOrFakeReveal(src) {
      this.cutMuzakForFake();
      this.stopActiveCustom(true);
      if (!this.enabled) return;
      this.ensure();

      if (!src) {
        this.playFakeReveal();
        return;
      }

      const track = new Audio();
      track.src = src;
      track.preload = 'auto';
      track.volume = 0.58;
      track.playsInline = true;
      this.activeCustom = track;

      let fellBack = false;
      const fallback = () => {
        if (fellBack || this.activeCustom !== track) return;
        fellBack = true;
        this.activeCustom = null;
        this.playFakeReveal();
      };

      track.addEventListener('error', fallback, { once: true });
      track.addEventListener('ended', () => {
        if (this.activeCustom === track) this.activeCustom = null;
      }, { once: true });

      const playPromise = track.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (err && err.name === 'AbortError') return;
          fallback();
        });
      }
    }

    playFakeReveal() {
      this.cutMuzakForFake();
      this.stopActiveCustom(true);
      if (!this.enabled) return;
      this.ensure();
      const stinger = this.pickStinger();
      this.playStingerByKey(stinger.key, 0.92);
    }

    playOutcome(correct) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const seq = correct ? [587.33, 880] : [220, 196];
      seq.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.085);
        g.gain.setValueAtTime(0.09, now + idx * 0.085);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.22);
      });
    }

    playFanfare(highScore) {
      if (!this.enabled) return;
      this.ensure();
      if (highScore) {
        this.playTrueReveal();
        setTimeout(() => this.playStingerByKey('breakingBrass', 0.65), 420);
      } else {
        this.resumeMuzakSoftly();
        this.playOutcome(false);
      }
    }
  }

  window.FOTN_SOUND = new SoundEngine();
})();

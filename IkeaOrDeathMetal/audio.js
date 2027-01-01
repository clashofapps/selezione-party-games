/* Motore audio reale (MP3 CC BY bundled in ./audio/) + chime IKEA/click/tick leggeri via Web Audio API.
 * Usa HTMLAudioElement così funziona al 100% anche aprendo index.html via file:// senza server né rete.
 *
 * Crediti tracce:
 * - "./audio/cafe-jazz.mp3": "BossaBossa" — Kevin MacLeod (incompetech.com), CC BY 4.0
 * - "./audio/metal-demolition.mp3": "Demolition of Metal and Stone" (Axhom) — David Fau Casquel (archive.org/details/FreeMetalSongs), CC BY 3.0
 * - "./audio/metal-styles.mp3": "Mixed Metal Styles" — David Fau Casquel (archive.org/details/FreeMetalSongs), CC BY 3.0
 */
(function () {
  // Momenti verificati a massima energia RMS (analisi FFT/PCM offline) per zero intro vuote
  const METAL_CLIPS = [
    { key: 'demolition', start: 92, dur: 2.8, label: 'demolition-92s' },
    { key: 'demolition', start: 52, dur: 2.7, label: 'demolition-52s' },
    { key: 'demolition', start: 79, dur: 2.9, label: 'demolition-79s' },
    { key: 'demolition', start: 104, dur: 2.6, label: 'demolition-104s' },
    { key: 'demolition', start: 177, dur: 2.8, label: 'demolition-177s' },
    { key: 'demolition', start: 64, dur: 2.5, label: 'demolition-64s' },
    { key: 'demolition', start: 39, dur: 2.7, label: 'demolition-39s' },
    { key: 'demolition', start: 133, dur: 2.6, label: 'demolition-133s' },
    { key: 'styles', start: 24, dur: 2.9, label: 'styles-24s' },
    { key: 'styles', start: 38, dur: 2.7, label: 'styles-38s' },
    { key: 'styles', start: 2, dur: 2.6, label: 'styles-2s' }
  ];

  const CAFE_TARGET_ON = 0.48;
  const CAFE_TARGET_DUCK = 0.14;
  const METAL_REVEAL_VOL = 0.36;
  const METAL_INTRUSION_VOL = 0.44;
  const CAFE_LOOP_END = 161.2;

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.musicEnabled = true;

      // Tracce MP3 reali
      this.cafe = this.makeAudio('./audio/cafe-jazz.mp3', true);
      this.metalTracks = {
        demolition: this.makeAudio('./audio/metal-demolition.mp3', false),
        styles: this.makeAudio('./audio/metal-styles.mp3', false)
      };
      this.audioUnlocked = false;
      this.activeMetal = null;
      this.metalStopTimer = null;
      this.metalFadeInterval = null;
      this.cafeFadeInterval = null;
      this.musicDuckTimeout = null;
      this.musicRunning = false;
      this.musicMode = 'muted'; // 'on' | 'duck' | 'muted' | 'cut'
      this.lastClipIdx = -1;

      // Intrusioni casuali 45–120s
      this.intrusionTimer = null;
      this.intrusionEndTimeout = null;
      this.intrusionActive = false;
      this.onIntrusion = null;

      // Mantiene compatibilità con i controlli diagnostici
      this.hasRealAudio = true;

      // Evita il breve silenzio finale in coda al file BossaBossa (167s -> loopa pulito a 161.2s)
      this.cafe.addEventListener('timeupdate', () => {
        if (this.cafe.currentTime >= CAFE_LOOP_END) {
          this.cafe.currentTime = 0.4;
        }
      });
    }

    makeAudio(src, loop) {
      const a = new Audio();
      a.src = src;
      a.preload = 'auto';
      a.loop = Boolean(loop);
      a.volume = 0;
      a.playsInline = true;
      return a;
    }

    ensure() {
      if (!this.enabled && !this.musicEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.ctx) this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      }
      if (!this.audioUnlocked) {
        this.audioUnlocked = true;
        // Precarica le tracce metal senza suono al primo gesto utente così i reveal sono istantanei
        Object.values(this.metalTracks).forEach((track) => {
          if (track.readyState === 0) track.load();
        });
      }
      return this.ctx;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (!this.enabled) {
        this.cancelIntrusion(false);
        this.stopActiveMetal(true);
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
        if (this.cafe.paused) {
          this.cafe.play().catch(() => {});
        }
        this.fadeCafeTo(CAFE_TARGET_ON, 380);
      } else if (this.musicMode === 'duck') {
        if (this.cafe.paused) {
          this.cafe.play().catch(() => {});
        }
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

    duckMuzakForIkea() {
      this.cancelIntrusion(false);
      this.stopActiveMetal(false);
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
      }, 1050);
    }

    cutMuzakForMetal() {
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
      this.stopActiveMetal(false);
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

    /* ===================== CLIP REALI DEATH/THRASH METAL ===================== */
    pickMetalClip(forcedIdx) {
      if (typeof forcedIdx === 'number' && forcedIdx >= 0 && forcedIdx < METAL_CLIPS.length) {
        this.lastClipIdx = forcedIdx;
        return METAL_CLIPS[forcedIdx];
      }
      let idx = Math.floor(Math.random() * METAL_CLIPS.length);
      if (idx === this.lastClipIdx) idx = (idx + 1) % METAL_CLIPS.length;
      this.lastClipIdx = idx;
      return METAL_CLIPS[idx];
    }

    stopActiveMetal(instant) {
      if (this.metalStopTimer) {
        clearTimeout(this.metalStopTimer);
        this.metalStopTimer = null;
      }
      if (this.metalFadeInterval) {
        clearInterval(this.metalFadeInterval);
        this.metalFadeInterval = null;
      }
      const track = this.activeMetal;
      if (!track) return;
      if (instant || track.volume <= 0.02) {
        track.pause();
        track.volume = 0;
        this.activeMetal = null;
        return;
      }
      const startVol = track.volume;
      const startTime = Date.now();
      this.metalFadeInterval = setInterval(() => {
        const t = Math.min(1, (Date.now() - startTime) / 140);
        track.volume = startVol * (1 - t);
        if (t >= 1) {
          clearInterval(this.metalFadeInterval);
          this.metalFadeInterval = null;
          track.pause();
          track.volume = 0;
          if (this.activeMetal === track) this.activeMetal = null;
        }
      }, 20);
    }

    playMetalClip(clip, volume, durationSec, onEnded) {
      this.stopActiveMetal(true);
      const track = this.metalTracks[clip.key];
      if (!track) return;
      this.activeMetal = track;

      const startPlayback = () => {
        if (this.activeMetal !== track || !this.enabled) return;
        try {
          track.currentTime = clip.start;
        } catch (_) {}
        track.volume = volume;
        track.play().catch(() => {});

        const fadeLead = 0.24;
        const waitMs = Math.max(400, Math.round((durationSec - fadeLead) * 1000));
        this.metalStopTimer = setTimeout(() => {
          this.metalStopTimer = null;
          const startVol = track.volume;
          const t0 = Date.now();
          this.metalFadeInterval = setInterval(() => {
            const p = Math.min(1, (Date.now() - t0) / (fadeLead * 1000));
            track.volume = startVol * (1 - p);
            if (p >= 1) {
              clearInterval(this.metalFadeInterval);
              this.metalFadeInterval = null;
              track.pause();
              track.volume = 0;
              if (this.activeMetal === track) this.activeMetal = null;
              if (onEnded) onEnded();
            }
          }, 20);
        }, waitMs);
      };

      if (track.readyState >= 1) {
        startPlayback();
      } else {
        track.addEventListener('loadedmetadata', startPlayback, { once: true });
        track.load();
      }
    }

    setIntrusionCallback(fn) {
      this.onIntrusion = typeof fn === 'function' ? fn : null;
    }

    scheduleNextIntrusion() {
      if (this.intrusionTimer) clearTimeout(this.intrusionTimer);
      if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
      // Casuale tra 45s e 120s
      const delayMs = 45000 + Math.floor(Math.random() * 75001);
      this.intrusionTimer = setTimeout(() => {
        this.intrusionTimer = null;
        if (!this.musicRunning || !this.enabled || !this.musicEnabled) return;
        if (this.musicMode === 'on' && !this.intrusionActive) {
          this.triggerMetalIntrusion();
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
      if (this.intrusionActive) {
        this.stopActiveMetal(true);
      }
      this.intrusionActive = false;
      if (resumeMusic && this.musicRunning && this.enabled && this.musicEnabled) {
        this.musicMode = 'on';
        this.applyCurrentMusicMode();
        this.scheduleNextIntrusion();
      }
    }

    triggerMetalIntrusion(forcedIdx) {
      if (!this.enabled) return null;
      this.ensure();
      if (this.intrusionTimer) {
        clearTimeout(this.intrusionTimer);
        this.intrusionTimer = null;
      }
      if (this.intrusionEndTimeout) {
        clearTimeout(this.intrusionEndTimeout);
        this.intrusionEndTimeout = null;
      }

      const clip = this.pickMetalClip(forcedIdx);
      const wasRunning = this.musicRunning && this.musicMode === 'on';
      this.intrusionActive = true;

      // Taglio secco istantaneo della traccia café jazz
      if (this.musicRunning) {
        this.musicMode = 'cut';
        this.applyCurrentMusicMode();
      }

      if (this.onIntrusion) {
        try { this.onIntrusion(clip.label, clip.dur); } catch (_) {}
      }

      this.playMetalClip(clip, METAL_INTRUSION_VOL, clip.dur, () => {
        this.intrusionEndTimeout = setTimeout(() => {
          this.intrusionEndTimeout = null;
          this.intrusionActive = false;
          if (wasRunning && this.musicRunning && this.enabled && this.musicEnabled && this.musicMode === 'cut') {
            this.musicMode = 'on';
            this.applyCurrentMusicMode();
          }
          this.scheduleNextIntrusion();
        }, 180);
      });

      return clip.label;
    }

    /* ===================== EFFETTI UI & CHIME IKEA ===================== */
    playClick() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.04);
      gain.gain.setValueAtTime(0.06, now);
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
      const freq = urgent ? 940 : 620;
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

    /* Ding-dong pulito da showroom svedese */
    playIkeaReveal() {
      this.duckMuzakForIkea();
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [
        { f: 523.25, t: 0.0, d: 0.24 },
        { f: 659.25, t: 0.10, d: 0.24 },
        { f: 783.99, t: 0.20, d: 0.34 },
        { f: 1046.5, t: 0.30, d: 0.60 }
      ];
      notes.forEach(({ f, t, d }) => {
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const gain = ctx.createGain();
        const og = ctx.createGain();
        osc.type = 'sine';
        over.type = 'sine';
        osc.frequency.setValueAtTime(f, now + t);
        over.frequency.setValueAtTime(f * 2, now + t);
        og.gain.setValueAtTime(0.14, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.15, now + t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
        osc.connect(gain);
        over.connect(og);
        og.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t);
        over.start(now + t);
        osc.stop(now + t + d + 0.04);
        over.stop(now + t + d + 0.04);
      });
    }

    /* Vera chitarra/batteria death-thrash metal reale (MP3 CC BY)! */
    playMetalReveal() {
      this.cutMuzakForMetal();
      if (!this.enabled) return;
      this.ensure();
      const clip = this.pickMetalClip();
      this.playMetalClip(clip, METAL_REVEAL_VOL, 2.5);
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
        this.playIkeaReveal();
        setTimeout(() => this.playMetalReveal(), 380);
      } else {
        this.resumeMuzakSoftly();
        this.playOutcome(false);
      }
    }
  }

  window.IODM_SOUND = new SoundEngine();
})();

/* ============================================================
   Mochi Pomo — Cozy Soft-Girl Procedural Lo-Fi BGM Engine
   100% Web Audio API (Zero external audio dependencies)
   ============================================================ */

// Crash-proof localStorage helper with in-memory fallback for strict Android/iOS WebViews
(() => {
  const mem = Object.create(null);
  window.MochiStorage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
      }
    },
    set(key, val) {
      const str = String(val);
      mem[key] = str;
      try {
        window.localStorage.setItem(key, str);
      } catch {
        // Safely retained in memory when storage is blocked or full
      }
    },
    remove(key) {
      delete mem[key];
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore restricted storage errors
      }
    },
  };
})();

(() => {
  const TRACKS = {
    strawberry: {
      id: 'strawberry',
      name: 'Strawberry Tea',
      emoji: '🍓',
      vibe: 'warm rhodes & soft beat',
      bpm: 74,
      swing: 0.04,
      filterCutoff: 1950,
      hasBeats: true,
      // Fmaj9 -> Em7 -> Dm9 -> Cmaj9 (Hz)
      chords: [
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [164.81, 196.0, 246.94, 293.66, 392.0],
        [146.83, 220.0, 261.63, 329.63, 349.23],
        [130.81, 196.0, 246.94, 293.66, 329.63],
      ],
      melodyScale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
      melodyPattern: [
        0, null, 2, null, 4, null, 3, null,
        2, null, 1, null, 0, null, null, null,
        3, null, 4, null, 5, null, 3, null,
        2, null, null, 1, 0, null, null, null,
      ],
    },
    coffee: {
      id: 'coffee',
      name: 'Iced Black Coffee',
      emoji: '🧊',
      vibe: 'espresso café ambiance & rain',
      bpm: 70,
      swing: 0.055,
      filterCutoff: 1750,
      hasBeats: true,
      hasCafeAmbiance: true,
      // Dark-roast smoky café jazz: Dm9 -> G13 -> Cmaj9 -> A7#9
      chords: [
        [146.83, 174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 329.63, 349.23, 440.0],
        [130.81, 164.81, 196.0, 246.94, 293.66],
        [110.0, 164.81, 196.0, 261.63, 311.13],
      ],
      melodyScale: [440.0, 493.88, 523.25, 587.33, 659.25, 783.99],
      melodyPattern: [
        2, null, null, 3, 4, null, 2, null,
        1, null, 0, null, null, null, 2, null,
        4, null, 5, null, 4, null, 3, null,
        2, null, 1, null, 0, null, null, null,
      ],
    },
    cocoa: {
      id: 'cocoa',
      name: 'Winter Cocoa',
      emoji: '☕',
      vibe: 'holiday rhodes, chimes & soft beat',
      bpm: 66,
      swing: 0.045,
      filterCutoff: 2150,
      hasBeats: true,
      hasHolidayChimes: true,
      // Cozy fireside holiday jazz: Cmaj9 -> Am9 -> Fmaj9 -> G13
      chords: [
        [130.81, 164.81, 196.0, 246.94, 293.66],
        [110.0, 164.81, 196.0, 246.94, 261.63],
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [196.0, 246.94, 293.66, 329.63, 349.23],
      ],
      melodyScale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66],
      melodyPattern: [
        4, null, 3, null, 2, null, 0, null,
        2, null, 3, null, 4, null, null, null,
        5, null, 4, null, 3, null, 2, null,
        3, null, 1, null, 0, null, null, null,
      ],
    },
    midnight: {
      id: 'midnight',
      name: 'Midnight Cloud',
      emoji: '🌙',
      vibe: 'dreamy pillowy sleep-hop',
      bpm: 62,
      swing: 0.03,
      filterCutoff: 1350,
      hasBeats: false,
      // Dbmaj9 -> Bbm9 -> Gbmaj9 -> Ab13sus
      chords: [
        [138.59, 174.61, 207.65, 261.63, 311.13],
        [116.54, 174.61, 207.65, 261.63, 277.18],
        [185.0, 233.08, 277.18, 349.23, 415.3],
        [207.65, 277.18, 311.13, 369.99, 466.16],
      ],
      melodyScale: [554.37, 622.25, 698.46, 830.61, 932.33, 1108.73],
      melodyPattern: [
        null, 0, null, 2, null, 3, null, null,
        4, null, 2, null, 1, null, null, null,
        3, null, null, 4, 5, null, 3, null,
        2, null, 1, null, null, 0, null, null,
      ],
    },
  };

  class CozyLofiEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicBus = null;
      this.musicFilter = null;
      this.compressor = null;

      this.rainGain = null;
      this.rainSource = null;
      this.vinylGain = null;
      this.vinylSource = null;
      this.cafeGain = null;
      this.cafeSource = null;
      this.fireplaceGain = null;
      this.fireplaceSource = null;
      this.noiseBuffer = null;

      this.playing = false;
      this.trackId = 'strawberry';
      this.volume = 0.55;
      this.muted = false;
      this.rainOn = true;
      this.vinylOn = true;
      this.fireplaceOn = false;

      this.schedulerTimer = null;
      this.stepIndex = 0;
      this.nextStepTime = 0;
    }

    initContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          try {
            this.ctx.resume().catch(() => {});
          } catch {
            // Ignore resume error
          }
        }
        return this.ctx;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }

      if (this.ctx.state === 'suspended') {
        try {
          this.ctx.resume().catch(() => {});
        } catch {
          // Ignore suspended state before gesture
        }
      }

      // Gentle master glue compressor
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 3;
      this.compressor.attack.value = 0.015;
      this.compressor.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = TRACKS[this.trackId].filterCutoff;
      this.musicFilter.Q.value = 0.7;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.82;

      this.musicBus.connect(this.musicFilter);
      this.musicFilter.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.createSharedBuffers();
      this.setupAmbience();

      return this.ctx;
    }

    createSharedBuffers() {
      // Short filtered white noise buffer for snare/hi-hat
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.5);
      this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    setupAmbience() {
      const sampleRate = this.ctx.sampleRate;

      // 1. Cozy Soft Rain (pink-ish noise looped smoothly)
      const rainLen = sampleRate * 3;
      const rainBuf = this.ctx.createBuffer(2, rainLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const out = rainBuf.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < rainLen; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.042;
          b6 = white * 0.115926;
        }
      }

      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1150;
      rainFilter.Q.value = 0.45;

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = this.rainOn ? 0.24 : 0.0001;

      this.rainSource = this.ctx.createBufferSource();
      this.rainSource.buffer = rainBuf;
      this.rainSource.loop = true;
      this.rainSource.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);
      this.rainSource.start();

      // 2. Warm Vinyl Crackle (subtle dust pops + gentle room tone)
      const vinylLen = sampleRate * 4;
      const vinylBuf = this.ctx.createBuffer(1, vinylLen, sampleRate);
      const vOut = vinylBuf.getChannelData(0);
      for (let i = 0; i < vinylLen; i++) {
        let sample = (Math.random() * 2 - 1) * 0.008;
        if (Math.random() < 0.00055) {
          sample += (Math.random() * 2 - 1) * (0.22 + Math.random() * 0.25);
        }
        vOut[i] = sample;
      }

      const vinylFilter = this.ctx.createBiquadFilter();
      vinylFilter.type = 'highpass';
      vinylFilter.frequency.value = 900;

      this.vinylGain = this.ctx.createGain();
      this.vinylGain.gain.value = this.vinylOn ? 0.16 : 0.0001;

      this.vinylSource = this.ctx.createBufferSource();
      this.vinylSource.buffer = vinylBuf;
      this.vinylSource.loop = true;
      this.vinylSource.connect(vinylFilter);
      vinylFilter.connect(this.vinylGain);
      this.vinylGain.connect(this.masterGain);
      this.vinylSource.start();

      // 3. Warm Espresso Café Ambiance (soft low room murmur + steam warmth for Iced Black Coffee track)
      const cafeLen = sampleRate * 4;
      const cafeBuf = this.ctx.createBuffer(2, cafeLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const cOut = cafeBuf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < cafeLen; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.025 * white) / 1.025;
          const swell = 0.72 + 0.28 * Math.sin((i / sampleRate) * 1.4 + ch * 1.8);
          cOut[i] = last * 0.24 * swell;
        }
      }

      const cafeFilter = this.ctx.createBiquadFilter();
      cafeFilter.type = 'bandpass';
      cafeFilter.frequency.value = 520;
      cafeFilter.Q.value = 0.65;

      this.cafeGain = this.ctx.createGain();
      this.cafeGain.gain.value = TRACKS[this.trackId].hasCafeAmbiance ? 0.26 : 0.0001;

      this.cafeSource = this.ctx.createBufferSource();
      this.cafeSource.buffer = cafeBuf;
      this.cafeSource.loop = true;
      this.cafeSource.connect(cafeFilter);
      cafeFilter.connect(this.cafeGain);
      this.cafeGain.connect(this.masterGain);
      this.cafeSource.start();

      // 4. Cozy Fireplace Crackle (warm low hearth rumble + gentle wood pops)
      const fireLen = sampleRate * 4;
      const fireBuf = this.ctx.createBuffer(2, fireLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const fOut = fireBuf.getChannelData(ch);
        let rumble = 0;
        let crackleEnv = 0;
        for (let i = 0; i < fireLen; i++) {
          const white = Math.random() * 2 - 1;
          // Warm hearth brown-noise rumble
          rumble = (rumble + 0.018 * white) / 1.018;
          // Soft organic wood crackle sparks
          if (Math.random() < 0.00075) {
            crackleEnv = 0.35 + Math.random() * 0.45;
          }
          crackleEnv *= 0.965;
          const spark = crackleEnv > 0.005 ? (Math.random() * 2 - 1) * crackleEnv : 0;
          fOut[i] = rumble * 0.38 + spark * 0.48;
        }
      }

      const fireLowpass = this.ctx.createBiquadFilter();
      fireLowpass.type = 'lowpass';
      fireLowpass.frequency.value = 3200;

      this.fireplaceGain = this.ctx.createGain();
      this.fireplaceGain.gain.value = this.fireplaceOn ? 0.34 : 0.0001;

      this.fireplaceSource = this.ctx.createBufferSource();
      this.fireplaceSource.buffer = fireBuf;
      this.fireplaceSource.loop = true;
      this.fireplaceSource.connect(fireLowpass);
      fireLowpass.connect(this.fireplaceGain);
      this.fireplaceGain.connect(this.masterGain);
      this.fireplaceSource.start();
    }

    // Gentle crystalline music-box holiday chime for Winter Cocoa
    playHolidayChime(freq, time) {
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 2, time);
      harm.frequency.setValueAtTime(freq * 3, time);

      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.06, time);
      harmGain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.048, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 1.15);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.musicBus);

      osc.start(time);
      harm.start(time);
      osc.stop(time + 1.2);
      harm.stop(time + 1.2);
    }

    // Subtle iced-coffee glass clink & espresso steam puff for café ambiance
    playCafeClink(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const freq = 2200 + Math.random() * 850;
      osc.frequency.setValueAtTime(freq, time);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, time + 0.09);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.018, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.12);
    }

    // Play a warm electric piano (Rhodes-like) chord with subtle tape detune
    playChord(freqs, time, duration) {
      freqs.forEach((freq, idx) => {
        const start = time + idx * 0.022; // gentle strummed feel
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        overtone.type = 'triangle';

        // Warm lo-fi tape drift
        const drift = (Math.random() - 0.5) * 9;
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(drift, start);
        osc.detune.linearRampToValueAtTime(drift + (Math.random() - 0.5) * 6, start + duration);

        overtone.frequency.setValueAtTime(freq * 2, start);
        overtone.detune.setValueAtTime(drift, start);

        const overtoneGain = this.ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.08, start);
        overtoneGain.gain.exponentialRampToValueAtTime(0.005, start + 0.45);

        const peak = 0.095 / Math.sqrt(freqs.length);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.055);
        gain.gain.exponentialRampToValueAtTime(peak * 0.45, start + duration * 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.35);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(this.musicBus);

        osc.start(start);
        overtone.start(start);
        osc.stop(start + duration + 0.4);
        overtone.stop(start + duration + 0.4);
      });
    }

    // Warm sub bass root note
    playBass(freq, time, duration) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq / 2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.14, time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    }

    // Soft pillowy Rhodes bell melody note
    playMelodyNote(freq, time, duration) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 10, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.068, time + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + duration + 0.06);
    }

    // Pillowy muted lo-fi kick
    playKick(time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(112, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.24, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(time);
      osc.stop(time + 0.26);
    }

    // Soft brushed lo-fi snare
    playSnare(time) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1450;
      filter.Q.value = 0.8;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.085, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      src.start(time);
      src.stop(time + 0.16);
    }

    // Whisper-soft closed hi-hat
    playHat(time, accent = false) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 4800;

      const gain = this.ctx.createGain();
      const peak = accent ? 0.032 : 0.018;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peak, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicBus);
      src.start(time);
      src.stop(time + 0.06);
    }

    scheduleStep(step, time) {
      const track = TRACKS[this.trackId];
      const stepDur = 60 / track.bpm / 2; // 8th-note steps (8 steps per bar, 32 steps = 4 bars)
      const localStep = step % 32;
      const bar = Math.floor(localStep / 8);
      const stepInBar = localStep % 8;

      // Apply subtle swing to off-beats
      const t = stepInBar % 2 === 1 ? time + stepDur * track.swing : time;

      // Chord + warm bass at the start of every bar (and gentle ghost chord on beat 3.5 occasionally)
      if (stepInBar === 0) {
        const chord = track.chords[bar % track.chords.length];
        this.playChord(chord, t, stepDur * 7.6);
        this.playBass(chord[0], t, stepDur * 6.5);
      }

      // Melody sprinkle (with gentle probability so it breathes naturally)
      const melNoteIdx = track.melodyPattern[localStep];
      if (melNoteIdx !== null && melNoteIdx !== undefined && Math.random() < 0.78) {
        const freq = track.melodyScale[melNoteIdx % track.melodyScale.length];
        this.playMelodyNote(freq, t + 0.01, stepDur * 2.2);
      }

      // Soft chillhop beat pattern (8th-note grid)
      if (track.hasBeats) {
        if (stepInBar === 0 || stepInBar === 5) {
          this.playKick(t);
        }
        if (stepInBar === 2 || stepInBar === 6) {
          this.playSnare(t);
        }
        if (stepInBar % 2 === 0 || Math.random() < 0.65) {
          this.playHat(t, stepInBar % 2 === 0);
        }
      }

      // Occasional soft ice-cube / espresso cup clink on Iced Black Coffee track
      if (track.hasCafeAmbiance && stepInBar === 3 && Math.random() < 0.35) {
        this.playCafeClink(t + 0.04);
      }

      // Gentle holiday music-box chimes on Winter Cocoa track
      if (track.hasHolidayChimes && (stepInBar === 0 || stepInBar === 4) && Math.random() < 0.72) {
        const chimeFreq = track.melodyScale[(bar + stepInBar) % track.melodyScale.length];
        this.playHolidayChime(chimeFreq, t + 0.02);
      }
    }

    schedulerTick() {
      if (!this.playing || !this.ctx) return;
      const track = TRACKS[this.trackId];
      const stepDur = 60 / track.bpm / 2;
      const lookahead = 0.18;

      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
        this.nextStepTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % 32;
      }
    }

    getTargetGain() {
      return this.muted ? 0.0001 : Math.max(0.0001, this.volume);
    }

    play() {
      const ctx = this.initContext();
      if (!ctx) return false;
      if (this.playing) return true;

      this.playing = true;
      if (ctx.state === 'suspended') {
        try {
          ctx.resume().catch(() => {});
        } catch {
          // Ignore resume errors
        }
      }
      this.nextStepTime = ctx.currentTime + 0.06;

      // Smooth fade-in (respects global mute!)
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.getTargetGain(), now + 0.45);

      this.schedulerTick();
      this.schedulerTimer = setInterval(() => this.schedulerTick(), 60);
      return true;
    }

    pause() {
      if (!this.playing) return;
      this.playing = false;
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;

      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
    }

    toggle() {
      if (this.playing) {
        this.pause();
        return false;
      }
      return this.play();
    }

    setTrack(trackId) {
      if (!TRACKS[trackId]) return;
      this.trackId = trackId;
      this.stepIndex = 0;
      if (this.ctx && this.musicFilter) {
        this.musicFilter.frequency.setTargetAtTime(
          TRACKS[trackId].filterCutoff,
          this.ctx.currentTime,
          0.18
        );
      }
      if (this.ctx && this.cafeGain) {
        this.cafeGain.gain.setTargetAtTime(
          TRACKS[trackId].hasCafeAmbiance ? 0.26 : 0.0001,
          this.ctx.currentTime,
          0.25
        );
      }
      if (this.playing && this.ctx) {
        this.nextStepTime = this.ctx.currentTime + 0.08;
      }
    }

    setVolume(val) {
      this.volume = Math.min(1, Math.max(0, Number(val) || 0));
      if (this.playing && this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          this.getTargetGain(),
          this.ctx.currentTime,
          0.08
        );
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.playing && this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(
          this.getTargetGain(),
          this.ctx.currentTime,
          0.08
        );
      }
    }

    setRain(enabled) {
      this.rainOn = Boolean(enabled);
      if (this.ctx && this.rainGain) {
        this.rainGain.gain.setTargetAtTime(
          this.rainOn ? 0.24 : 0.0001,
          this.ctx.currentTime,
          0.18
        );
      }
    }

    setVinyl(enabled) {
      this.vinylOn = Boolean(enabled);
      if (this.ctx && this.vinylGain) {
        this.vinylGain.gain.setTargetAtTime(
          this.vinylOn ? 0.16 : 0.0001,
          this.ctx.currentTime,
          0.18
        );
      }
    }

    setFireplace(enabled) {
      this.fireplaceOn = Boolean(enabled);
      if (this.ctx && this.fireplaceGain) {
        this.fireplaceGain.gain.setTargetAtTime(
          this.fireplaceOn ? 0.34 : 0.0001,
          this.ctx.currentTime,
          0.18
        );
      }
    }

    isPlaying() {
      return this.playing;
    }

    getTracks() {
      return Object.values(TRACKS);
    }

    getTrack() {
      return TRACKS[this.trackId];
    }

    getState() {
      return {
        playing: this.playing,
        trackId: this.trackId,
        volume: this.volume,
        muted: this.muted,
        rainOn: this.rainOn,
        vinylOn: this.vinylOn,
        fireplaceOn: this.fireplaceOn,
      };
    }
  }

  window.MochiLofi = new CozyLofiEngine();

  // Resume Lo-Fi AudioContext cleanly on the first mobile touch/tap gesture
  const unlockLofiAudio = () => {
    const ctx = window.MochiLofi && window.MochiLofi.ctx;
    if (ctx && ctx.state === 'suspended') {
      try {
        ctx.resume().catch(() => {});
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('touchstart', unlockLofiAudio, { passive: true });
  window.addEventListener('pointerdown', unlockLofiAudio, { passive: true });
})();

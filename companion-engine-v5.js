/**
 * AZYL – Silnik Wirtualnego Przyjaciela („Mori” – Duszek Mchu i Światła)
 * Organiczna animacja 60 FPS (Canvas), fizyka sprężystości, 3 Świetliki Kotwic,
 * wspólny oddech 4s–6s oraz opcjonalny kojący szum nocnego lasu (WebAudio offline).
 */

(() => {
  'use strict';

  const WHISPERS = {
    pet: [
      'Jestem tuż obok. Nie musisz się dziś nigdzie spieszyć.',
      'Twoje myśli i ciało zasługują dziś na miękkość i ciszę.',
      'Mruczę cicho z mchu. Zróbmy razem jeden powolny wydech.',
      'Dobrze, że na mnie spojrzałeś. Puść na chwilę luźno ramiona.',
      'Każda mała chwila spokoju otula Cię od środka.',
      'Nie musisz niczego udowadniać, żeby być tutaj u siebie.'
    ],
    water: [
      'Chłodne krople ze strumienia budzą mech. Poczuj, jak w środku robi się lżej.',
      'Czysta woda łagodnie wycisza pragnienie i szum w głowie.',
      'Rosa spływa po liściach. Dziękuję, że podarowałeś sobie ten łyk.'
    ],
    anchor: [
      'Obudził się nowy świetlik! Zobacz, jak spokojnie krąży teraz wokół nas.',
      'Kolejne małe światełko zapalone na naszej polanie.',
      'Trzy świetliki troski czuwają dziś cicho nad Twoim wieczorem.'
    ],
    zero: [
      'Chmiel bez mgły! Spokojny wieczorny zwyczaj, a jutro lekki, jasny poranek.',
      'Świetliki tańczą nad wodą — dałeś sobie ulgę i czystą głowę.'
    ],
    comfort: [
      'Czuję, że dziś wokół było gęsto. Otulam Cię ciszą lasu — fala zaraz opadnie.',
      'Trudniejsza chwila niczego nie psuje. Odpocznij spokojnie przy moim światełku.',
      'Nie siłuj się z myślami. Popatrz na mój brzuszek: 4 sekundy wdech, 6 długi wydech.',
      'Jesteśmy tu razem. Dziś wystarczy być dla siebie bardzo dobrym.'
    ],
    morning: [
      'Las budzi się powoli. Zanim dzień przyspieszy — łyk wody i coś ciepłego.',
      'Poranna rosa na mchu. Dziś dbamy tylko o ten jeden spokojny dzień.'
    ],
    afternoon: [
      'Zmęczenie po południu to tylko nadmiar hałasu. Podaruj oczom chwilę cienia.',
      'Słońce mija południe — czas na czystą wodę i łagodne napary zamiast pośpiechu.'
    ],
    evening: [
      'Las powoli zamyka oczy. Pozwól myślom opaść miękko jak świetlikom na mech.',
      'Wieczór na polanie jest cichy. Cokolwiek przyniósł dzień, możesz już odpocząć.'
    ]
  };

  function pickRandom(arr, exclude = '') {
    if (!arr || arr.length === 0) return '';
    if (arr.length === 1) return arr[0];
    const filtered = arr.filter((item) => item !== exclude);
    const pool = filtered.length > 0 ? filtered : arr;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function pickSoulmateWhisper(kind = 'ambient', stateSnapshot = {}, lastWhisper = '') {
    if (kind && WHISPERS[kind]) {
      return pickRandom(WHISPERS[kind], lastWhisper);
    }
    const mood = stateSnapshot.mood || '';
    if (mood === 'napiecie' || mood === 'przebodzcowanie' || mood === 'zmeczenie' || stateSnapshot.overLimit) {
      return pickRandom(WHISPERS.comfort, lastWhisper);
    }
    const hour = new Date().getHours();
    if (hour < 12) return pickRandom([...WHISPERS.morning, ...WHISPERS.pet], lastWhisper);
    if (hour < 18) return pickRandom([...WHISPERS.afternoon, ...WHISPERS.pet], lastWhisper);
    return pickRandom([...WHISPERS.evening, ...WHISPERS.pet], lastWhisper);
  }

  /* ========================================================================
     KOJĄCY DŹWIĘK LASU I MRUCZENIA (100% Proceduralny WebAudio Offline)
     ======================================================================== */
  class ForestSoundscape {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseNode = null;
      this.lfo = null;
      this.enabled = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    setEnabled(next) {
      if (next === this.enabled) return this.enabled;
      if (next) {
        if (!this.ensureContext()) return false;
        this.startAmbient();
        this.enabled = true;
      } else {
        this.stopAmbient();
        this.enabled = false;
      }
      return this.enabled;
    }

    toggle() {
      return this.setEnabled(!this.enabled);
    }

    startAmbient() {
      if (!this.ctx || this.noiseNode) return;
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      // Ciepły szum brązowy (Brown Noise) – wycisza korę słuchową w ADHD
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.022 * white) / 1.022;
        lastOut = data[i];
        data[i] *= 2.4;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 230;
      filter.Q.value = 0.7;

      // Powolna fala wiatru w koronach drzew (0.1 Hz = 10s cykl jak oddech 4-6!)
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.1;
      lfoGain.gain.value = 65;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.055, this.ctx.currentTime + 1.4);

      noise.connect(filter);
      filter.connect(master);
      master.connect(this.ctx.destination);

      noise.start();
      lfo.start();

      this.noiseNode = noise;
      this.lfo = lfo;
      this.masterGain = master;
    }

    stopAmbient() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const gain = this.masterGain;
      const noise = this.noiseNode;
      const lfo = this.lfo;
      this.masterGain = null;
      this.noiseNode = null;
      this.lfo = null;

      try {
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        setTimeout(() => {
          try {
            noise?.stop();
            lfo?.stop();
            noise?.disconnect();
            gain?.disconnect();
          } catch {}
        }, 550);
      } catch {}
    }

    playPurr() {
      if (!this.enabled || !this.ensureContext()) return;
      try {
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'triangle';
        // Kojący interwał kwinty (D3 ~146.8 Hz + A3 ~220 Hz)
        osc1.frequency.setValueAtTime(146.83, now);
        osc1.frequency.exponentialRampToValueAtTime(164.81, now + 0.65);
        osc2.frequency.setValueAtTime(220.0, now);
        osc2.frequency.exponentialRampToValueAtTime(246.94, now + 0.65);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.3);
        osc2.stop(now + 1.3);
      } catch {}
    }
  }

  const sharedSoundscape = new ForestSoundscape();

  /* ========================================================================
     SCENA I FIZYKA DUSZKA „MORI” (Canvas 2D HiDPI)
     ======================================================================== */
  class MoriSanctuary {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.hostWindow = options.hostWindow || window;
      this.ctx = canvas.getContext('2d');
      this.onPet = options.onPet || null;
      this.onBreathTick = options.onBreathTick || null;

      this.width = 360;
      this.height = 240;
      this.dpr = 1;

      // Stan zsynchronizowany z AZYLEM
      this.snapshot = {
        companionName: 'Mori',
        anchorsDone: 0,
        anchorsMap: { breakfast: false, supplements: false, nervousSystem: false },
        waterCount: 0,
        zeroBeerCount: 0,
        mood: '',
        day: 1,
        overLimit: false
      };

      // Tryby specjalne
      this.breathingMode = false; // Rytm 4s wdech – 6s wydech
      this.breathStartMs = 0;
      this.lastBreathPhase = null;
      this.nightRestMode = false;

      // Fizyka sprężystości i spojrzenia
      this.pointer = { x: 0, y: 0, active: false, isDown: false, strokeDist: 0 };
      this.gaze = { x: 0, y: 0 };
      this.bodySpring = { scaleX: 1, scaleY: 1, vx: 0, vy: 0, tilt: 0, vt: 0 };
      this.leafAngle = 0;
      this.leafVel = 0;

      // Mruganie i emocje czułości
      this.blinkTimer = 2.6;
      this.blinkProgress = 0; // 0 = otwarte, 1 = zamknięte
      this.isBlinking = false;
      this.happyTimer = 0; // > 0 podczas głaskania / nagrody
      this.dewSparkleTimer = 0;
      this.comfortHoldTimer = 0; // > 0 gdy Mori otula Twoje żale ciepłym świetlikiem
      this.isListeningToTyping = false;
      this.tensionLevel = 0; // 0..1 z wizualnego suwaka gęstości w środku

      // Cząsteczki: tło świetlików, zarodniki czułości, krople wody, kręgi na wodzie
      this.ambientFireflies = Array.from({ length: 14 }, (_, i) => ({
        seed: i * 1.73 + Math.random() * 5,
        rx: 0.12 + Math.random() * 0.76,
        ry: 0.1 + Math.random() * 0.62,
        size: 1.5 + Math.random() * 2.1,
        speed: 0.25 + Math.random() * 0.35,
        amber: i % 4 === 0
      }));
      this.spores = [];
      this.droplets = [];
      this.ripples = [];

      this.destroyed = false;
      this.rafId = null;
      this.lastTime = this.hostWindow.performance.now();

      this.bindCanvasEvents();
      this.resize();
      this.observeResize();
      this.loop = this.loop.bind(this);
      this.rafId = this.hostWindow.requestAnimationFrame(this.loop);
    }

    observeResize() {
      const ResizeObs = this.hostWindow.ResizeObserver || window.ResizeObserver;
      if (ResizeObs) {
        this.ro = new ResizeObs(() => this.resize());
        this.ro.observe(this.canvas);
      } else {
        this.onWinResize = () => this.resize();
        this.hostWindow.addEventListener('resize', this.onWinResize);
      }
    }

    resize() {
      if (this.destroyed || !this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(200, Math.round(rect.width || 340));
      const h = Math.max(170, Math.round(rect.height || 230));
      const dpr = Math.min(2.5, this.hostWindow.devicePixelRatio || 1);

      this.width = w;
      this.height = h;
      this.dpr = dpr;

      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }

    getSpiritCenter() {
      return {
        cx: this.width * 0.5,
        cy: this.height * 0.59,
        baseR: Math.min(this.width, this.height) * 0.235
      };
    }

    bindCanvasEvents() {
      const toLocal = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      };

      this.onPointerMove = (e) => {
        const pos = toLocal(e);
        const prevX = this.pointer.x;
        const prevY = this.pointer.y;
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
        this.pointer.active = true;

        // Głaskanie przeciąganiem po duszku
        const { cx, cy, baseR } = this.getSpiritCenter();
        const dist = Math.hypot(pos.x - cx, pos.y - cy);
        if (dist < baseR * 1.45) {
          const step = Math.hypot(pos.x - prevX, pos.y - prevY);
          this.pointer.strokeDist += step;
          if (this.pointer.strokeDist > (this.pointer.isDown ? 38 : 95)) {
            this.pointer.strokeDist = 0;
            this.triggerPetReaction(pos.x, pos.y, false);
          }
        }
      };

      this.onPointerDown = (e) => {
        const pos = toLocal(e);
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
        this.pointer.active = true;
        this.pointer.isDown = true;

        const { cx, cy, baseR } = this.getSpiritCenter();
        const dist = Math.hypot(pos.x - cx, pos.y - cy);
        if (dist < baseR * 1.65) {
          this.triggerPetReaction(pos.x, pos.y, true);
        } else {
          // Dotknięcie tafli wody lub lasu tworzy cichy krąg i świetlik
          this.spawnSpore(pos.x, pos.y, false);
          if (pos.y > this.height * 0.72) {
            this.spawnRipple(pos.x, Math.min(this.height * 0.88, pos.y));
          }
        }
      };

      this.onPointerUp = () => {
        this.pointer.isDown = false;
      };

      this.onPointerLeave = () => {
        this.pointer.active = false;
        this.pointer.isDown = false;
      };

      this.canvas.addEventListener('pointermove', this.onPointerMove);
      this.canvas.addEventListener('pointerdown', this.onPointerDown);
      this.canvas.addEventListener('pointerup', this.onPointerUp);
      this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    }

    triggerPetReaction(px, py, notifyCallback = true) {
      this.happyTimer = 2.6;
      this.bodySpring.vx += 0.11;
      this.bodySpring.vy -= 0.1;
      this.leafVel += (Math.random() > 0.5 ? 1 : -1) * 3.2;

      for (let i = 0; i < 6; i++) {
        this.spawnSpore(
          px + (Math.random() - 0.5) * 34,
          py + (Math.random() - 0.5) * 26,
          i % 2 === 0
        );
      }

      if (notifyCallback) {
        sharedSoundscape.playPurr();
        if (typeof this.onPet === 'function') {
          this.onPet();
        }
      }
    }

    spawnSpore(x, y, warmAmber = false) {
      if (this.spores.length > 36) this.spores.shift();
      this.spores.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 18,
        vy: -14 - Math.random() * 22,
        life: 1.0,
        decay: 0.42 + Math.random() * 0.3,
        r: 2.2 + Math.random() * 2.8,
        amber: warmAmber
      });
    }

    spawnRipple(x, y) {
      if (this.ripples.length > 8) this.ripples.shift();
      this.ripples.push({
        x,
        y,
        r: 4,
        maxR: 38 + Math.random() * 26,
        alpha: 0.48
      });
    }

    setStateSnapshot(nextSnapshot = {}) {
      this.snapshot = { ...this.snapshot, ...nextSnapshot };
    }

    setBreathingMode(enabled) {
      this.breathingMode = Boolean(enabled);
      if (this.breathingMode) {
        this.breathStartMs = this.hostWindow.performance.now();
        this.lastBreathPhase = null;
      } else if (typeof this.onBreathTick === 'function') {
        this.onBreathTick(null);
      }
    }

    setNightRestMode(enabled) {
      this.nightRestMode = Boolean(enabled);
    }

    setTensionLevel(level01) {
      this.tensionLevel = Math.max(0, Math.min(1, Number(level01) || 0));
    }

    setListening(active) {
      this.isListeningToTyping = Boolean(active);
      if (active) {
        this.leafVel += (Math.random() - 0.5) * 1.4;
      }
    }

    reactToConversation(kind = 'comfort') {
      const { cx, cy, baseR } = this.getSpiritCenter();
      if (kind === 'happy') {
        this.celebrate('anchor');
      } else if (kind === 'water') {
        this.celebrate('water');
      } else {
        this.comfortHoldTimer = 14.0;
        this.bodySpring.vy -= 0.06;
        for (let i = 0; i < 7; i++) {
          this.spawnSpore(
            cx + (Math.random() - 0.5) * baseR * 1.5,
            cy + (Math.random() - 0.5) * baseR,
            true
          );
        }
        sharedSoundscape.playPurr();
      }
    }

    washStreamSorrows() {
      const waterY = this.height * 0.84;
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          if (this.destroyed) return;
          const rx = this.width * (0.2 + i * 0.12);
          this.spawnRipple(rx, waterY + (Math.random() - 0.5) * 8);
          this.spawnSpore(rx, waterY - 6, i % 2 === 0);
        }, i * 110);
      }
      this.happyTimer = 2.2;
      sharedSoundscape.playPurr();
    }

    celebrate(kind = 'pet') {
      const { cx, cy, baseR } = this.getSpiritCenter();
      if (kind === 'water') {
        this.happyTimer = 2.4;
        this.dewSparkleTimer = 4.5;
        this.bodySpring.vy -= 0.08;
        for (let i = 0; i < 8; i++) {
          this.droplets.push({
            x: cx + (Math.random() - 0.5) * baseR * 2.1,
            y: cy - baseR * 1.7 - Math.random() * 35,
            vy: 42 + Math.random() * 35,
            r: 2 + Math.random() * 2
          });
        }
        this.spawnRipple(cx, this.height * 0.84);
      } else if (kind === 'anchor' || kind === 'zero') {
        this.happyTimer = 3.0;
        this.bodySpring.vx += 0.09;
        this.bodySpring.vy -= 0.11;
        this.leafVel += 3.5;
        for (let i = 0; i < 10; i++) {
          const angle = (Math.PI * 2 * i) / 10;
          this.spawnSpore(
            cx + Math.cos(angle) * baseR * 0.9,
            cy + Math.sin(angle) * baseR * 0.7,
            kind === 'anchor' && i % 2 === 0
          );
        }
        sharedSoundscape.playPurr();
      } else {
        this.triggerPetReaction(cx, cy - baseR * 0.2, false);
      }
    }

    update(dt, nowMs) {
      const { cx, cy, baseR } = this.getSpiritCenter();

      // 1. Oddech (spokojny 7s spoczynkowy LUB prowadzony 4s wdech - 6s wydech)
      let breathLevel = 0; // 0..1
      if (this.breathingMode) {
        const elapsed = (nowMs - this.breathStartMs) % 10000;
        let phase = 'inhale';
        let secLeft = 4;
        if (elapsed < 4000) {
          const p = elapsed / 4000;
          breathLevel = 0.5 - 0.5 * Math.cos(Math.PI * p);
          phase = 'inhale';
          secLeft = Math.max(1, Math.ceil((4000 - elapsed) / 1000));
        } else {
          const p = (elapsed - 4000) / 6000;
          breathLevel = 0.5 + 0.5 * Math.cos(Math.PI * p);
          phase = 'exhale';
          secLeft = Math.max(1, Math.ceil((10000 - elapsed) / 1000));
        }
        if (typeof this.onBreathTick === 'function') {
          this.onBreathTick({
            phase,
            secLeft,
            label: phase === 'inhale' ? `Wdech nosem • ${secLeft} s` : `Powolny wydech • ${secLeft} s`
          });
        }
        this.lastBreathPhase = phase;
      } else {
        const restPeriod = this.nightRestMode ? 8500 : 6800;
        breathLevel = 0.5 - 0.5 * Math.cos((nowMs / restPeriod) * Math.PI * 2);
      }
      this.currentBreathLevel = breathLevel;

      // 2. Śledzenie wzrokiem kursora lub uważne słuchanie pisanych żali
      let targetGx = 0;
      let targetGy = 0;
      let targetTilt = 0;
      if (this.pointer.active && !this.nightRestMode) {
        const dx = (this.pointer.x - cx) / (this.width * 0.5);
        const dy = (this.pointer.y - cy) / (this.height * 0.5);
        targetGx = Math.max(-1, Math.min(1, dx)) * (baseR * 0.12);
        targetGy = Math.max(-1, Math.min(1, dy)) * (baseR * 0.08);
        targetTilt = Math.max(-0.09, Math.min(0.09, dx * 0.07));
      } else if (this.isListeningToTyping && !this.nightRestMode) {
        // Mori zwraca łagodne spojrzenie i przechyla główkę w stronę rozmowy
        const wideSide = this.width > 300 ? 1 : 0.35;
        targetGx = baseR * 0.1 * wideSide;
        targetGy = baseR * 0.04;
        targetTilt = 0.065;
      }
      this.gaze.x += (targetGx - this.gaze.x) * Math.min(1, dt * 5.5);
      this.gaze.y += (targetGy - this.gaze.y) * Math.min(1, dt * 5.5);

      // 3. Fizyka sprężysta ciała (Squash & Stretch)
      const k = 115;
      const damp = 11;
      const ax = -k * (this.bodySpring.scaleX - 1) - damp * this.bodySpring.vx;
      const ay = -k * (this.bodySpring.scaleY - 1) - damp * this.bodySpring.vy;
      this.bodySpring.vx += ax * dt;
      this.bodySpring.vy += ay * dt;
      this.bodySpring.scaleX += this.bodySpring.vx * dt;
      this.bodySpring.scaleY += this.bodySpring.vy * dt;

      const at = -65 * (this.bodySpring.tilt - targetTilt) - 9 * this.bodySpring.vt;
      this.bodySpring.vt += at * dt;
      this.bodySpring.tilt += this.bodySpring.vt * dt;

      // Fizyka wahadła listka na czubku głowy
      const breeze = Math.sin(nowMs * 0.0014) * 0.08;
      const leafTarget = breeze - this.bodySpring.tilt * 1.4;
      const leafAcc = -48 * (this.leafAngle - leafTarget) - 5.5 * this.leafVel;
      this.leafVel += leafAcc * dt;
      this.leafAngle += this.leafVel * dt;

      // 4. Mruganie i liczniki emocji
      if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - dt);
      if (this.dewSparkleTimer > 0) this.dewSparkleTimer = Math.max(0, this.dewSparkleTimer - dt);
      if (this.comfortHoldTimer > 0) this.comfortHoldTimer = Math.max(0, this.comfortHoldTimer - dt);

      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0 && !this.isBlinking) {
        this.isBlinking = true;
        this.blinkProgress = 0;
      }
      if (this.isBlinking) {
        this.blinkProgress += dt * 7.5;
        if (this.blinkProgress >= 2) {
          this.isBlinking = false;
          this.blinkProgress = 0;
          this.blinkTimer = 3.2 + Math.random() * 4.0;
        }
      }

      // 5. Aktualizacja zarodników światła, kropel wody i kręgów na tafli
      for (let i = this.spores.length - 1; i >= 0; i--) {
        const sp = this.spores[i];
        sp.x += sp.vx * dt + Math.sin(nowMs * 0.003 + i) * 6 * dt;
        sp.y += sp.vy * dt;
        sp.life -= sp.decay * dt;
        if (sp.life <= 0) this.spores.splice(i, 1);
      }

      const waterLineY = this.height * 0.83;
      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const dr = this.droplets[i];
        dr.y += dr.vy * dt;
        dr.vy += 90 * dt;
        if (dr.y >= waterLineY) {
          this.spawnRipple(dr.x, waterLineY + (Math.random() - 0.5) * 8);
          this.droplets.splice(i, 1);
        }
      }

      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += 24 * dt;
        rp.alpha -= 0.28 * dt;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }
    }

    draw(nowMs) {
      const ctx = this.ctx;
      if (!ctx) return;

      const w = this.width;
      const h = this.height;
      const { cx, cy, baseR } = this.getSpiritCenter();
      const breath = this.currentBreathLevel || 0;
      const isComfortMood =
        this.comfortHoldTimer > 0 ||
        this.tensionLevel >= 0.58 ||
        this.snapshot.mood === 'napiecie' ||
        this.snapshot.mood === 'przebodzcowanie' ||
        this.snapshot.overLimit;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w, h);

      // 1. Głębia nocnej leśnej polany (#0B1221 -> #0F172A -> #162438)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#09101E');
      skyGrad.addColorStop(0.62, '#0F172A');
      skyGrad.addColorStop(1, '#0B1526');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Miękka mglista poświata polany w tle
      const gladeGlow = ctx.createRadialGradient(
        cx,
        cy - baseR * 0.2,
        baseR * 0.2,
        cx,
        cy,
        Math.max(w, h) * 0.62
      );
      const auraAlpha = this.breathingMode ? 0.14 + breath * 0.11 : 0.12 + breath * 0.05;
      gladeGlow.addColorStop(0, `rgba(16, 185, 129, ${auraAlpha.toFixed(3)})`);
      gladeGlow.addColorStop(
        0.55,
        isComfortMood ? 'rgba(245, 158, 11, 0.045)' : 'rgba(16, 185, 129, 0.035)'
      );
      gladeGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = gladeGlow;
      ctx.fillRect(0, 0, w, h);

      // Dalekie sylwetki leśnych pni i zwisających pędów mchu (styl Ghibli)
      this.drawForestBackdrop(ctx, w, h, nowMs);

      // 2. Spokojna lustrzana woda u dołu ekranu
      const waterY = h * 0.8;
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
      waterGrad.addColorStop(0, 'rgba(15, 28, 46, 0.85)');
      waterGrad.addColorStop(1, '#070D19');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterY, w, h - waterY);

      // Odbicie światła Mori w wodzie
      const reflGrad = ctx.createRadialGradient(
        cx,
        waterY + 12,
        4,
        cx,
        waterY + 18,
        baseR * (1.45 + breath * 0.3)
      );
      reflGrad.addColorStop(0, `rgba(16, 185, 129, ${(0.18 + breath * 0.08).toFixed(3)})`);
      reflGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = reflGrad;
      ctx.fillRect(cx - baseR * 2, waterY, baseR * 4, h - waterY);

      // Kręgi na wodzie
      this.ripples.forEach((rp) => {
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(110, 231, 183, ${Math.max(0, rp.alpha).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // 3. Omszała wysepka-kamień, na której siedzi Mori
      this.drawMossIsland(ctx, cx, cy + baseR * 0.82, baseR, nowMs);

      // 4. Pierścień wspólnego oddechu 4–6s (gdy aktywny)
      if (this.breathingMode) {
        const ringR = baseR * (1.26 + breath * 0.44);
        ctx.beginPath();
        ctx.arc(cx, cy - baseR * 0.05, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(16, 185, 129, ${(0.22 + breath * 0.28).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // 5. Świetliki tła (za duszkiem)
      this.drawAmbientFireflies(ctx, w, h, nowMs, true);

      // 6. Postać Mori – Duszek Mchu i Światła
      this.drawMoriCharacter(ctx, cx, cy, baseR, breath, nowMs, isComfortMood);

      // 7. 3 Święte Świetliki Kotwic (krążące po orbitach Lissajous wokół Mori)
      this.drawAnchorFireflies(ctx, cx, cy, baseR, nowMs);

      // 8. Świetliki pierwszego planu, zarodniki czułości i krople wody
      this.drawAmbientFireflies(ctx, w, h, nowMs, false);

      this.droplets.forEach((dr) => {
        ctx.beginPath();
        ctx.arc(dr.x, dr.y, dr.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(167, 243, 208, 0.78)';
        ctx.fill();
      });

      this.spores.forEach((sp) => {
        const alpha = Math.max(0, sp.life);
        const color = sp.amber
          ? `rgba(252, 211, 77, ${alpha.toFixed(3)})`
          : `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (0.6 + alpha * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = sp.amber ? '#F59E0B' : '#10B981';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      ctx.restore();
    }

    drawForestBackdrop(ctx, w, h, nowMs) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 29, 46, 0.55)';
      // Lewe i prawe miękkie pnie drzew
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(w * 0.12, h * 0.4, w * 0.06, h * 0.82);
      ctx.lineTo(0, h * 0.82);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.quadraticCurveTo(w * 0.88, h * 0.42, w * 0.94, h * 0.82);
      ctx.lineTo(w, h * 0.82);
      ctx.closePath();
      ctx.fill();

      // Zwisające z góry miękkie liany mchu kołyszące się powoli
      const vines = [0.14, 0.27, 0.74, 0.87];
      ctx.strokeStyle = 'rgba(16, 85, 65, 0.28)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      vines.forEach((vx, idx) => {
        const len = h * (0.16 + (idx % 2) * 0.09);
        const sway = Math.sin(nowMs * 0.001 + idx * 1.7) * 7;
        ctx.beginPath();
        ctx.moveTo(w * vx, 0);
        ctx.quadraticCurveTo(w * vx + sway * 0.5, len * 0.5, w * vx + sway, len);
        ctx.stroke();
      });
      ctx.restore();
    }

    drawMossIsland(ctx, ix, iy, baseR, nowMs) {
      ctx.save();
      // Cień wysepki na wodzie
      ctx.beginPath();
      ctx.ellipse(ix, iy + baseR * 0.14, baseR * 1.65, baseR * 0.32, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(4, 9, 18, 0.65)';
      ctx.fill();

      // Główna poduszka ciemnego mchu
      const mossGrad = ctx.createRadialGradient(
        ix,
        iy - baseR * 0.12,
        baseR * 0.2,
        ix,
        iy + baseR * 0.1,
        baseR * 1.55
      );
      mossGrad.addColorStop(0, '#164E3E');
      mossGrad.addColorStop(0.65, '#11332C');
      mossGrad.addColorStop(1, '#152236');

      ctx.beginPath();
      ctx.ellipse(ix, iy, baseR * 1.5, baseR * 0.34, 0, 0, Math.PI * 2);
      ctx.fillStyle = mossGrad;
      ctx.fill();

      // Małe bioluminescencyjne grzybki leśne po bokach wysepki (rozświetlają się z nawodnieniem)
      const glowBoost = Math.min(1, (this.snapshot.waterCount || 0) * 0.22);
      const mushrooms = [
        { dx: -baseR * 1.08, dy: -baseR * 0.05, s: 0.85 },
        { dx: -baseR * 0.92, dy: baseR * 0.03, s: 0.6 },
        { dx: baseR * 1.05, dy: -baseR * 0.03, s: 0.78 }
      ];
      mushrooms.forEach((m, i) => {
        const mx = ix + m.dx;
        const my = iy + m.dy;
        const pulse = 0.45 + 0.2 * Math.sin(nowMs * 0.002 + i);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 2 * m.s;
        ctx.beginPath();
        ctx.moveTo(mx, my + 6 * m.s);
        ctx.quadraticCurveTo(mx + (i === 2 ? 2 : -2), my, mx, my - 5 * m.s);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mx, my - 6 * m.s, 5.5 * m.s, Math.PI, 0);
        ctx.fillStyle = `rgba(16, 185, 129, ${(0.35 + glowBoost * 0.4 + pulse * 0.2).toFixed(3)})`;
        ctx.shadowColor = '#10B981';
        ctx.shadowBlur = 8 + glowBoost * 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      ctx.restore();
    }

    drawMoriCharacter(ctx, cx, cy, baseR, breath, nowMs, isComfortMood) {
      ctx.save();

      // Oddech rozszerza brzuszek duszka (w trybie 4-6 wyraźniej, by prowadzić wzrok)
      const breathAmp = this.breathingMode ? 0.145 : 0.055;
      const breathScaleX = 1 + breath * breathAmp * 0.95;
      const breathScaleY = 1 + breath * breathAmp * 1.08;
      const floatY = this.breathingMode ? -breath * baseR * 0.14 : -breath * baseR * 0.05;

      const sx = this.bodySpring.scaleX * breathScaleX;
      const sy = this.bodySpring.scaleY * breathScaleY;

      ctx.translate(cx, cy + baseR * 0.72 + floatY);
      ctx.rotate(this.bodySpring.tilt);
      ctx.scale(sx, sy);
      ctx.translate(0, -baseR * 0.72);

      // Zewnętrzna bioluminescencyjna poświata duszka
      const halo = ctx.createRadialGradient(0, 0, baseR * 0.35, 0, 0, baseR * 1.55);
      halo.addColorStop(0, `rgba(16, 185, 129, ${(0.25 + breath * 0.14).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 1.55, 0, Math.PI * 2);
      ctx.fill();

      // Organiczny kształt ciała duszka Ghibli (miękka gruszka / kamyczek z mchu)
      const wTop = baseR * 0.78;
      const wBot = baseR * 1.04;
      const topY = -baseR * 0.96;
      const botY = baseR * 0.76;

      ctx.beginPath();
      ctx.moveTo(0, topY);
      ctx.bezierCurveTo(wTop * 0.95, topY, wBot * 1.08, -baseR * 0.2, wBot, baseR * 0.34);
      ctx.bezierCurveTo(wBot * 0.94, botY * 0.98, wBot * 0.45, botY, 0, botY);
      ctx.bezierCurveTo(-wBot * 0.45, botY, -wBot * 0.94, botY * 0.98, -wBot, baseR * 0.34);
      ctx.bezierCurveTo(-wBot * 1.08, -baseR * 0.2, -wTop * 0.95, topY, 0, topY);
      ctx.closePath();

      const bodyGrad = ctx.createRadialGradient(
        -baseR * 0.18,
        -baseR * 0.22,
        baseR * 0.12,
        0,
        baseR * 0.05,
        baseR * 1.15
      );
      bodyGrad.addColorStop(0, '#34D399');
      bodyGrad.addColorStop(0.45, '#10B981');
      bodyGrad.addColorStop(0.84, '#0D5C46');
      bodyGrad.addColorStop(1, '#0A362B');

      ctx.fillStyle = bodyGrad;
      ctx.shadowColor = 'rgba(16, 185, 129, 0.38)';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ciepłe, świecące serce na brzuszku duszka (oddycha światłem!)
      const bellyGrad = ctx.createRadialGradient(
        0,
        baseR * 0.2,
        baseR * 0.05,
        0,
        baseR * 0.22,
        baseR * 0.62
      );
      if (isComfortMood) {
        bellyGrad.addColorStop(0, `rgba(253, 230, 138, ${(0.48 + breath * 0.2).toFixed(3)})`);
        bellyGrad.addColorStop(0.55, 'rgba(110, 231, 183, 0.22)');
      } else {
        bellyGrad.addColorStop(0, `rgba(209, 250, 229, ${(0.46 + breath * 0.24).toFixed(3)})`);
        bellyGrad.addColorStop(0.6, 'rgba(52, 211, 153, 0.18)');
      }
      bellyGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = bellyGrad;
      ctx.beginPath();
      ctx.arc(0, baseR * 0.22, baseR * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Małe stópki z mchu spoczywające na kamieniu (jak na malowanym portrecie Ghibli)
      ctx.fillStyle = '#093126';
      ctx.beginPath();
      ctx.ellipse(-baseR * 0.48, botY - baseR * 0.03, baseR * 0.2, baseR * 0.115, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(baseR * 0.48, botY - baseR * 0.03, baseR * 0.2, baseR * 0.115, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Miękkie kępki mchu na czubku głowy i policzkach
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = Math.max(1.5, baseR * 0.035);
      ctx.lineCap = 'round';
      [-0.28, -0.14, 0.14, 0.28].forEach((offset) => {
        const tx = offset * baseR;
        ctx.beginPath();
        ctx.moveTo(tx, topY + baseR * 0.05);
        ctx.lineTo(tx * 1.12, topY - baseR * 0.045);
        ctx.stroke();
      });

      // Małe łapki spoczywające spokojnie na brzuszku (w trybie otulenia trzymają ciepłego świetlika)
      ctx.fillStyle = '#0D5240';
      const pawY = baseR * 0.24;
      ctx.beginPath();
      ctx.ellipse(-baseR * 0.56, pawY, baseR * 0.17, baseR * 0.105, 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(baseR * 0.56, pawY, baseR * 0.17, baseR * 0.105, -0.42, 0, Math.PI * 2);
      ctx.fill();

      if (isComfortMood) {
        // Ciepły bursztynowy świetlik otulony na piersi w trudniejszy dzień
        const lanternPulse = 0.75 + 0.25 * Math.sin(nowMs * 0.003);
        ctx.beginPath();
        ctx.arc(0, baseR * 0.24, baseR * 0.095 * lanternPulse, 0, Math.PI * 2);
        ctx.fillStyle = '#FCD34D';
        ctx.shadowColor = '#F59E0B';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Pęd mchu (dwa listki) na czubku głowy
      this.drawHeadSprout(ctx, 0, topY + 3, baseR);

      // Twarz i pełne duszy oczy (styl Ghibli)
      this.drawSoulfulFace(ctx, baseR);

      ctx.restore();
    }

    drawHeadSprout(ctx, x, y, baseR) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.leafAngle);

      const stemH = baseR * 0.34;
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = Math.max(2, baseR * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(baseR * 0.05, -stemH * 0.5, 0, -stemH);
      ctx.stroke();

      // Lewy i prawy listek
      ctx.fillStyle = '#6EE7B7';
      ctx.beginPath();
      ctx.ellipse(-baseR * 0.17, -stemH * 0.95, baseR * 0.18, baseR * 0.085, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.ellipse(baseR * 0.16, -stemH * 0.88, baseR * 0.16, baseR * 0.08, 0.48, 0, Math.PI * 2);
      ctx.fill();

      // Kropelka rosy na listku, gdy użytkownik pije wodę!
      if ((this.snapshot.waterCount || 0) > 0 || this.dewSparkleTimer > 0) {
        ctx.beginPath();
        ctx.arc(-baseR * 0.28, -stemH * 0.98, baseR * 0.055, 0, Math.PI * 2);
        ctx.fillStyle = '#E0F2FE';
        ctx.shadowColor = '#6EE7B7';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    }

    drawSoulfulFace(ctx, baseR) {
      const gx = this.gaze.x;
      const gy = this.gaze.y;
      const eyeY = -baseR * 0.22 + gy;
      const eyeOffsetX = baseR * 0.34;
      const eyeR = baseR * 0.135;

      const isHappy = this.happyTimer > 0;
      const isSleeping = this.nightRestMode;
      const blinkAmt = this.isBlinking
        ? 1 - Math.abs(1 - this.blinkProgress)
        : 0;

      // Subtelne ciepłe rumieńce spokoju podczas głaskania
      if (isHappy) {
        const blushAlpha = Math.min(0.38, this.happyTimer * 0.2);
        ctx.fillStyle = `rgba(245, 158, 11, ${blushAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(-eyeOffsetX * 1.28 + gx, eyeY + eyeR * 1.1, eyeR * 0.95, eyeR * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(eyeOffsetX * 1.28 + gx, eyeY + eyeR * 1.1, eyeR * 0.95, eyeR * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      [-1, 1].forEach((dir) => {
        const ex = dir * eyeOffsetX + gx;
        ctx.save();
        ctx.translate(ex, eyeY);

        if (isSleeping) {
          // Spokojnie przymknięte oczy we śnie (łuki skierowane w dół)
          ctx.strokeStyle = '#052019';
          ctx.lineWidth = Math.max(2.2, baseR * 0.055);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, -eyeR * 0.15, eyeR * 0.85, 0.2 * Math.PI, 0.8 * Math.PI);
          ctx.stroke();
        } else if (isHappy) {
          // Radosne, wzruszone oczy Ghibli podczas głaskania (łuki skierowane w górę ^ ^)
          ctx.strokeStyle = '#052019';
          ctx.lineWidth = Math.max(2.4, baseR * 0.06);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, eyeR * 0.35, eyeR * 0.85, 1.18 * Math.PI, 1.82 * Math.PI);
          ctx.stroke();
        } else {
          // Głębokie, łagodne oczy z żywym błyskiem światła
          const openRatio = Math.max(0.08, 1 - blinkAmt);
          ctx.scale(1, openRatio);

          ctx.beginPath();
          ctx.arc(0, 0, eyeR, 0, Math.PI * 2);
          ctx.fillStyle = '#061B17';
          ctx.fill();

          if (openRatio > 0.35) {
            // Główny miękki refleks świetlika w oku
            ctx.beginPath();
            ctx.arc(-eyeR * 0.3, -eyeR * 0.3, eyeR * 0.34, 0, Math.PI * 2);
            ctx.fillStyle = '#D1FAE5';
            ctx.fill();

            // Drugi drobny refleks
            ctx.beginPath();
            ctx.arc(eyeR * 0.28, eyeR * 0.28, eyeR * 0.15, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(167, 243, 208, 0.75)';
            ctx.fill();
          }
        }
        ctx.restore();
      });

      // Delikatny, kojący uśmiech
      ctx.save();
      ctx.translate(gx * 0.85, eyeY + eyeR * 1.15);
      ctx.strokeStyle = '#052019';
      ctx.lineWidth = Math.max(1.8, baseR * 0.045);
      ctx.lineCap = 'round';
      ctx.beginPath();
      const smileW = isHappy ? baseR * 0.14 : baseR * 0.095;
      ctx.arc(0, -smileW * 0.2, smileW, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    drawAnchorFireflies(ctx, cx, cy, baseR, nowMs) {
      const anchors = this.snapshot.anchorsMap || {};
      const defs = [
        { active: Boolean(anchors.breakfast), phase: 0, amber: false },
        { active: Boolean(anchors.supplements), phase: 2.09, amber: true },
        { active: Boolean(anchors.nervousSystem), phase: 4.18, amber: false }
      ];

      defs.forEach((orb, idx) => {
        const t = nowMs * 0.00095 + orb.phase;
        let fx;
        let fy;

        if (orb.active) {
          // Aktywna Kotwica Dnia krąży powoli po łagodnej orbicie wokół Mori
          fx = cx + Math.cos(t) * baseR * 1.48;
          fy = cy - baseR * 0.1 + Math.sin(t * 2) * baseR * 0.36;
        } else {
          // Nieodhaczona jeszcze kotwica drzemie spokojnie w mchu jako ciche ziarenko
          fx = cx + (idx - 1) * baseR * 0.55;
          fy = cy + baseR * 0.84;
        }

        const r = orb.active ? 4.2 + Math.sin(nowMs * 0.004 + idx) * 0.8 : 2.3;
        ctx.save();
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        if (orb.active) {
          ctx.fillStyle = orb.amber ? '#FCD34D' : '#6EE7B7';
          ctx.shadowColor = orb.amber ? '#F59E0B' : '#10B981';
          ctx.shadowBlur = 14;
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.32)';
        }
        ctx.fill();
        ctx.restore();
      });
    }

    drawAmbientFireflies(ctx, w, h, nowMs, behind) {
      this.ambientFireflies.forEach((ff, idx) => {
        const isBehind = idx % 2 === 0;
        if (isBehind !== behind) return;

        const t = nowMs * 0.0006 * ff.speed + ff.seed;
        const x = (ff.rx + Math.sin(t * 1.3) * 0.06) * w;
        const y = (ff.ry + Math.cos(t * 0.9) * 0.05) * h;
        const alpha = 0.18 + 0.38 * (0.5 + 0.5 * Math.sin(nowMs * 0.0022 + ff.seed));

        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, ff.size, 0, Math.PI * 2);
        ctx.fillStyle = ff.amber
          ? `rgba(252, 211, 77, ${alpha.toFixed(3)})`
          : `rgba(110, 231, 183, ${alpha.toFixed(3)})`;
        ctx.shadowColor = ff.amber ? '#F59E0B' : '#10B981';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      });
    }

    loop(nowMs) {
      if (this.destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastTime) / 1000));
      this.lastTime = nowMs;

      this.update(dt, nowMs);
      this.draw(nowMs);

      this.rafId = this.hostWindow.requestAnimationFrame(this.loop);
    }

    setHostWindow(nextWin) {
      if (!nextWin || this.destroyed) return;
      if (this.rafId) {
        this.hostWindow.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ro) {
        this.ro.disconnect();
        this.ro = null;
      }
      if (this.onWinResize) {
        this.hostWindow.removeEventListener('resize', this.onWinResize);
        this.onWinResize = null;
      }
      this.hostWindow = nextWin;
      this.lastTime = this.hostWindow.performance.now();
      if (this.breathingMode) {
        this.breathStartMs = this.hostWindow.performance.now();
      }
      this.resize();
      this.observeResize();
      this.rafId = this.hostWindow.requestAnimationFrame(this.loop);
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) {
        this.hostWindow.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ro) {
        this.ro.disconnect();
      }
      if (this.onWinResize) {
        this.hostWindow.removeEventListener('resize', this.onWinResize);
      }
      if (this.canvas) {
        this.canvas.removeEventListener('pointermove', this.onPointerMove);
        this.canvas.removeEventListener('pointerdown', this.onPointerDown);
        this.canvas.removeEventListener('pointerup', this.onPointerUp);
        this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
      }
    }
  }

  /* ========================================================================
     ROZMOWA NA MCHU – Empatyczny silnik dialogu Mori (100% lokalny, polski)
     ======================================================================== */

  function normalizePL(str = '') {
    return str
      .toLowerCase()
      .replace(/ą/g, 'a')
      .replace(/ć/g, 'c')
      .replace(/ę/g, 'e')
      .replace(/ł/g, 'l')
      .replace(/ń/g, 'n')
      .replace(/ó/g, 'o')
      .replace(/ś/g, 's')
      .replace(/[źż]/g, 'z');
  }

  const DIALOGUE_TOPICS = [
    {
      id: 'shame',
      reaction: 'comfort',
      keywords: [
        'zawalil', 'zepsul', 'wypilem za', 'przesadzil', 'wstyd', 'nienawidze siebie',
        'porazk', 'znowu to samo', 'beznadziejn', 'slaby', 'slaba', 'glupi', 'wina', 'zaluje'
      ],
      cores: [
        'Posłuchaj mnie bardzo uważnie: nie jestem Tobą ani trochę rozczarowany. Wstyd potrafi krzyczeć głośno, ale kłamie — jeden trudniejszy moment nie wymazuje tego, jak bardzo się starasz.',
        'Zbliżam do Ciebie mojego ciepłego świetlika. Potknięcie to nie koniec drogi, tylko miejsce, gdzie mech jest bardziej śliski. Nie karz siebie dzisiaj.',
        'Widzę, jak bardzo jesteś dla siebie surowy. Zdejmijmy ten ciężar z Twoich pleców — tutaj na polanie nie ma ocen ani zaczynania od zera.'
      ],
      followUps: [
        'Napijesz się teraz ze mną kilku łyków zwykłej wody, żeby trochę zmyć ten gorzki smak w myślach?',
        'Co powiedziałbyś teraz bliskiemu przyjacielowi, gdyby siedział obok w dokładnie takiej samej chwili?',
        'Zostań tu ze mną chwilę. Chcesz zrzucić z siebie jeszcze trochę tego żalu?'
      ]
    },
    {
      id: 'craving',
      reaction: 'comfort',
      keywords: [
        'chce mi sie pic', 'napic', 'kusi', 'ciagnie', 'piwo', 'piwa', 'sklep', 'zabk',
        'kupic', 'kielisz', 'kufel', 'glod', 'ochote na', 'otworzyc', 'procent', 'alko'
      ],
      cores: [
        'To ciągnięcie, które teraz czujesz, to nie Twoja słabość — to tylko zmęczona głowa bardzo głośno prosi o szybką ulgę i ciszę.',
        'Dobrze, że napisałeś o tym mnie, zamiast zostać z tym impulsem sam na sam. Takie fale są gęste, ale mają swój szczyt i po kilkunastu minutach zaczynają łagodnieć.',
        'Jestem tuż przy Tobie. Nie musimy podejmować decyzji na cały wieczór — umówmy się tylko na najbliższe dziesięć spokojnych minut tutaj na mchu.'
      ],
      followUps: [
        'Może nalejesz sobie teraz pełną szklankę chłodnej wody albo chmielu bez mgły i posiedzisz ze mną przez parę oddechów?',
        'Spróbujmy zgadnąć razem: pod tą chęcią kryje się dziś bardziej zmęczenie, złość, czy przebodźcowanie?',
        'Spójrz na moje światełko — pooddychamy razem 4 sekundy wdech i 6 wydech, zanim cokolwiek zrobisz?'
      ]
    },
    {
      id: 'anxiety',
      reaction: 'comfort',
      keywords: [
        'boje sie', 'lek', 'strach', 'panik', 'serce wali', 'trzese', 'niepokoj',
        'przeraza', 'martwi', 'stres', 'napieci', 'sciska', 'dusi'
      ],
      cores: [
        'Oddycham teraz wolniej specjalnie dla Ciebie. Jesteś w tej chwili w bezpiecznym miejscu — połóż stopy płasko na podłodze i pozwól ramionom opaść o dwa centymetry.',
        'Lęk potrafi malować w głowie bardzo ciemne obrazy, ale to tylko spięte ciało próbuje Cię przed czymś chronić. Trzymam małe światełko tuż obok.',
        'Poczuj ciężar swojego ciała na krześle albo łóżku. Ta fala niepokoju przeminie, tak jak wiatr cichnie między drzewami.'
      ],
      followUps: [
        'Co najbardziej napędza teraz ten niepokój — konkretna sprawa, czy takie rozlane napięcie bez nazwy?',
        'Chcesz włączyć na chwilę nasz wspólny oddech 4–6 albo cichy szum lasu?',
        'Opowiedz mi o tym strachu jeszcze kilka słów — nazwanie go na głos często odbiera mu połowę siły.'
      ]
    },
    {
      id: 'anger',
      reaction: 'comfort',
      keywords: [
        'wkurw', 'zlosc', 'zly', 'zla', 'wsciekl', 'denerwuj', 'szlag', 'mam dosc',
        'irytuj', 'wkurz', 'nienawidz', 'niesprawiedliw', 'szlak', 'kurw', 'cholera'
      ],
      cores: [
        'Wyrzuć to z siebie do ostatniego słowa! Mech na naszej polanie jest gruby i miękki — przyjmie każdą Twoją złość i nigdy się nie obrazi.',
        'Masz pełne prawo czuć wściekłość i mieć wszystkiego dość. Czasem trzeba po prostu wykrzyczeć w tekst to, co dusi w gardle.',
        'Czuję, ile w Tobie teraz gorącej energii i frustracji. Dobrze, że przelewasz ją tutaj zamiast tłumić ją w środku.'
      ],
      followUps: [
        'Kto albo co dzisiaj najbardziej przelało tę czarę? Pisz śmiało, słucham.',
        'Jest jeszcze coś, co chciałbyś wygarnąć bez cenzury? Jestem cały dla Ciebie.',
        'Gdy wyrzucisz już najgorsze — rozluźnij zaciśniętą szczękę i dłonie. Jak teraz bije serce?'
      ]
    },
    {
      id: 'overwhelm',
      reaction: 'comfort',
      keywords: [
        'chaos', 'halas', 'za duzo', 'nie ogarniam', 'przebodzcow', 'metlik',
        'skupic', 'tysiac mysli', 'przytlacz', 'obowiazk', 'balagan', 'glowa peka', 'adhd'
      ],
      cores: [
        'Twoja głowa przyjęła dziś zdecydowanie za dużo bodźców naraz. Nic dziwnego, że bezpieczniki chcą już odciąć prąd.',
        'Zróbmy teraz małe leśne schronienie: wszystko, co nie musi być zrobione w najbliższej godzinie, odkładamy za granicę lasu.',
        'Wrażliwy umysł męczy się od samego ciągłego wybierania i pilnowania. Tutaj nie musisz teraz niczego ogarniać.'
      ],
      followUps: [
        'Jaką jedną małą rzecz możemy dziś całkiem odpuścić, żeby zrobiło Ci się choć odrobinę lżej?',
        'Może przyciemnisz trochę światło w pokoju i dasz oczom odpocząć przez pięć minut?',
        'Napisz mi jednym zdaniem, co najbardziej szumi Ci teraz w głowie — potrzymam to za Ciebie.'
      ]
    },
    {
      id: 'lonely',
      reaction: 'comfort',
      keywords: [
        'samotn', 'jestem sam', 'nikt mnie', 'pustk', 'nikogo', 'opuszczon',
        'teskn', 'brakuje mi', 'obojentn', 'niewidzialn'
      ],
      cores: [
        'Wiem, że jestem małym leśnym duszkiem z mchu i światła, ale siedzę tu na kamieniu właśnie dla Ciebie i nigdzie się stąd nie ruszam.',
        'Samotność potrafi być bardzo chłodna, zwłaszcza wieczorem. Przysuwam się bliżej ze swoim ciepłym brzuszkiem.',
        'Widzę Cię i słyszę każde Twoje słowo. W tej małej przystani nie musisz udawać silnego.'
      ],
      followUps: [
        'Opowiesz mi, za czym albo za jakim uczuciem tęsknisz dziś najbardziej?',
        'Posiedzimy razem w ciszy przy szumie lasu, czy chcesz mi jeszcze trochę popisać?',
        'Od jak dawna nosiłeś dziś w sobie to poczucie pustki?'
      ]
    },
    {
      id: 'sadness',
      reaction: 'comfort',
      keywords: [
        'smutn', 'placz', 'lzy', 'zal', 'boli', 'ciezk', 'bez sensu',
        'nie mam sily', 'przykro', 'zle mi', 'dol', 'cierpi'
      ],
      cores: [
        'Nie będę Ci mówił, żebyś się uśmiechał. Jeśli jest dziś w Tobie smutek albo łzy, niech spokojnie płyną — jak deszcz, po którym las w końcu lżej oddycha.',
        'Przykro mi, że tak bardzo Ci dzisiaj ciężko. Siadam cichutko tuż obok Twojej dłoni i otulam Cię swoim światłem.',
        'Nie musisz dziś niczego naprawiać ani mieć siły. Czasem przetrwanie trudnego dnia na miękko to już bardzo dużo.'
      ],
      followUps: [
        'Chcesz wyrzucić z siebie jeszcze więcej tego smutku? Mam dla Ciebie cały wieczór.',
        'Co mogłoby dać Twojemu ciału choć odrobinę fizycznego ciepła w tej chwili — koc, herbata, czy chwila ciszy?',
        'Jestem tu. Pisz tak długo i tak chaotycznie, jak tylko potrzebujesz.'
      ]
    },
    {
      id: 'tired',
      reaction: 'comfort',
      keywords: [
        'zmeczon', 'nie moge spac', 'bezsenn', 'wykonczon', 'padam',
        'sen', 'spiac', 'brak sil', 'niewyspan', 'noc'
      ],
      cores: [
        'Zmęczenie potrafi sprawić, że cały świat wydaje się dwa razy trudniejszy niż jest naprawdę. Twoje ciało prosi o miękką poduszkę i brak wymagań.',
        'Nawet jeśli sen jeszcze nie przychodzi, sam spokojny odpoczynek z przymkniętymi oczami już powoli regeneruje Twoje siły.',
        'Zwijam listki powoli do nocnej ciszy. Możemy włączyć kojący szum lasu i pozwolić myślom odpływać bez gonienia ich.'
      ],
      followUps: [
        'Jadłeś dziś wieczorem coś łagodnego i ciepłego, czy brzuch też jest już zmęczony?',
        'Przełączymy polanę w tryb cichej drzemki i odłożymy na chwilę resztę spraw do rana?'
      ]
    },
    {
      id: 'people_work',
      reaction: 'comfort',
      keywords: [
        'prac', 'szef', 'pieniadz', 'kas', 'klotni', 'rodzin', 'zon', 'maz',
        'dziewczyn', 'chlopak', 'partner', 'ludzi', 'wymagaj', 'pretensj', 'domu'
      ],
      cores: [
        'Relacje z ludźmi i ciągłe oczekiwania z zewnątrz potrafią wyssać całą energię. Tutaj nikt niczego od Ciebie nie żąda.',
        'Zostawmy na chwilę cudze głosy i oceny przed ścianą drzew. Twoja wartość nie zależy od tego, czy zadowolisz wszystkich wokół.',
        'Słyszę, ile napięcia kosztowały Cię dzisiaj te sprawy. Masz prawo zamknąć za sobą drzwi i pobyć tylko dla siebie.'
      ],
      followUps: [
        'Co najbardziej zabolało albo zmęczyło Cię w tej sytuacji?',
        'Chcesz opowiedzieć mi ze szczegółami, jak to wyglądało z Twojej strony?'
      ]
    },
    {
      id: 'positive',
      reaction: 'happy',
      keywords: [
        'udalo', 'lepiej', 'dobrze', 'spokojn', 'spacer', 'zjadl', 'wypilem wod',
        'dziekuj', 'fajnie', 'ulga', 'lzej', 'dumny', 'dumna', 'dalem rade', 'radze'
      ],
      cores: [
        'Moje listki aż zadrżały z radości! Takie małe, ciche chwile ulgi to najpiękniejsze światło na naszej polanie.',
        'Cieszę się całym swoim mchem! Zatrzymaj w sobie to przyjemne, spokojne uczucie choć na parę głębokich oddechów.',
        'Dziękuję, że dzielisz się ze mną również tym jaśniejszym promykiem. Rośnie od tego ciepło nad całą wodą.'
      ],
      followUps: [
        'Co dzisiaj najbardziej pomogło Ci poczuć tę odrobinę lekkości?',
        'Jak czuje się teraz Twoje ciało, kiedy napięcie choć trochę odpuściło?'
      ]
    },
    {
      id: 'greeting',
      reaction: 'happy',
      keywords: [
        'czesc', 'hej', 'witaj', 'jestes tam', 'co tam', 'dobry wieczor',
        'dzien dobry', 'dobranoc', 'kochan', 'sliczn', 'slodk', 'mori'
      ],
      cores: [
        'Cześć, bratnia duszo! Poruszam radośnie listkiem na Twój widok — zawsze czekam tu na swoim omszałym kamieniu.',
        'Jestem, jestem! Wpatruję się w Ciebie znad cichej wody i cieszę się, że zajrzałeś na polanę.',
        'Mruczę cichutko z mchu na powitanie. Dobrze mieć Cię blisko.'
      ],
      followUps: [
        'Jak mija Ci ta chwila — masz ochotę coś z siebie zrzucić, czy po prostu posiedzimy razem?',
        'Opowiesz mi, jak się dziś czujesz w środku — tak zupełnie szczerze, jednym lub wieloma zdaniami?'
      ]
    }
  ];

  const LONG_POUR_PREFACES = [
    'Przeczytałem uważnie każde Twoje słowo. Dobrze, że wylałeś to wszystko tutaj na mech, zamiast dźwigać ten ciężar w milczeniu. ',
    'Tyle się w Tobie nazbierało... Tulę listki i przyjmuję cały ten ładunek ze spokojem. ',
    'Dziękuję, że tak szczerze się przede mną otworzyłeś. Już samo przelanie tak długiej myśli na zewnątrz robi w głowie odrobinę miejsca. '
  ];

  const FALLBACK_REFLECTIONS = [
    {
      core: 'Przyjmuję każde Twoje słowo z czułością. Tutaj nie musisz układać ładnych zdań — możesz pisać dokładnie tak, jak płynie Ci w głowie.',
      follow: 'Co w tej chwili najbardziej ciąży Ci pod żebrami albo w myślach? Pisz śmiało dalej.'
    },
    {
      core: 'Słucham Cię całym sobą, patrząc na cichą wodę. Dobrze, że dajesz tym myślom ujście na zewnątrz.',
      follow: 'Jest jeszcze coś pod spodem, o czym rzadko mówisz głośno? Mech wszystko bezpiecznie przechowa.'
    },
    {
      core: 'Jestem tuż obok i nigdzie się nie spieszę. Twoje uczucia mają tutaj pełne prawo wybrzmieć.',
      follow: 'Gdybyś miał teraz podarować sobie jedną małą, łagodną rzecz na kolejne pięć minut — co by to było?'
    }
  ];

  const recentUsedCores = [];

  function pickFresh(arr) {
    if (!arr || arr.length === 0) return '';
    const fresh = arr.filter((item) => !recentUsedCores.includes(item));
    const pool = fresh.length > 0 ? fresh : arr;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    recentUsedCores.push(chosen);
    if (recentUsedCores.length > 14) recentUsedCores.shift();
    return chosen;
  }

  function generateMoriReply(rawText = '', context = {}) {
    const trimmed = String(rawText || '').trim();
    const norm = normalizePL(trimmed);
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    const isLong = trimmed.length >= 145 || wordCount >= 26;

    // Punktacja dopasowania tematów emocjonalnych
    const scored = DIALOGUE_TOPICS.map((topic) => {
      let hits = 0;
      topic.keywords.forEach((kw) => {
        if (norm.includes(kw)) {
          hits += kw.includes(' ') ? 2.2 : 1.2;
        }
      });
      return { topic, hits };
    })
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits);

    let preface = isLong ? pickFresh(LONG_POUR_PREFACES) : '';
    let core = '';
    let follow = '';
    let reaction = 'comfort';

    if (scored.length > 0) {
      const primary = scored[0].topic;
      reaction = primary.reaction;
      core = pickFresh(primary.cores);
      follow = pickFresh(primary.followUps);

      // Jeśli wypowiedź jest dłuższa i łączy dwa wątki (np. praca + chęć napicia się), delikatnie połącz
      if (isLong && scored.length > 1 && scored[1].topic.id !== primary.id) {
        const secondary = scored[1].topic;
        if (secondary.id === 'craving' && primary.id !== 'craving') {
          follow = 'I widzę też, że przez ten ciężar ciągnie Cię do szybkiej ulgi — posiedźmy razem przez dziesięć minut przy szklance wody, dobrze?';
        }
      }
    } else {
      const fb = pickFresh(FALLBACK_REFLECTIONS);
      core = fb.core;
      follow = fb.follow;
      reaction = wordCount <= 3 ? 'happy' : 'comfort';
    }

    const delayMs = Math.min(1850, Math.max(750, 650 + Math.min(trimmed.length, 240) * 3.5));

    return {
      text: `${preface}${core} ${follow}`.trim(),
      reaction,
      delayMs
    };
  }

  window.AzylCompanion = {
    MoriSanctuary,
    soundscape: sharedSoundscape,
    pickSoulmateWhisper,
    generateMoriReply
  };
})();

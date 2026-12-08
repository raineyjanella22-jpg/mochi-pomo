/* ============================================================
   Mochi Pomo v1.1 — Extra Cozy Arcade Mini-Games
   4. Flappy Mochi (Endless Flyer + Iced Coffee Bonus)
   5. Mochi Brick Breaker (Breakout + 3 Cozy Power-Ups)
   6. Cat Tuna Catcher (Street Cat + Purr Combo + Magnet Bell)
   + Soft Synthesized Web Audio Arcade SFX (respects global mute)
   ============================================================ */

(() => {
  const arcade = () => window.MochiArcade || null;
  const bridge = () => window.MochiBridge || {};
  const celebrate = (n) => bridge().celebrate && bridge().celebrate(n);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);
  const isSoundOn = () => (bridge().isSoundEnabled ? bridge().isSoundEnabled() : true);

  // ============================================================
  // Soft Synthesized Web Audio Arcade SFX (strictly respects mute)
  // ============================================================
  let sfxCtx = null;

  function getSfxCtx() {
    if (!isSoundOn()) return null;
    try {
      if (!sfxCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        sfxCtx = new AudioCtx();
      }
      if (sfxCtx.state === 'suspended') {
        sfxCtx.resume().catch(() => {});
      }
      return sfxCtx;
    } catch {
      return null;
    }
  }

  // Resume arcade AudioContext on first mobile touch/tap
  const unlockSfxOnGesture = () => {
    if (sfxCtx && sfxCtx.state === 'suspended') {
      try { sfxCtx.resume().catch(() => {}); } catch {}
    }
  };
  window.addEventListener('touchstart', unlockSfxOnGesture, { passive: true });
  window.addEventListener('pointerdown', unlockSfxOnGesture, { passive: true });

  function tone(freqStart, freqEnd, dur, type = 'sine', vol = 0.06, delay = 0) {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    }
    gain.gain.setValueAtTime(0.0008, t);
    gain.gain.linearRampToValueAtTime(vol, t + Math.min(0.018, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  const SFX = {
    flap: () => tone(340, 580, 0.11, 'sine', 0.055),
    scorePip: () => {
      tone(660, 880, 0.1, 'triangle', 0.055);
      tone(880, 990, 0.12, 'sine', 0.045, 0.06);
    },
    coffeeBonus: () => {
      [587.33, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, f * 1.03, 0.14, 'sine', 0.055, i * 0.055);
      });
    },
    paddleBounce: () => tone(290, 390, 0.08, 'triangle', 0.055),
    brickPop: (rowIdx = 0) => {
      const base = 460 + (5 - Math.min(5, rowIdx)) * 68;
      tone(base, base * 1.18, 0.09, 'sine', 0.055);
    },
    powerUp: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, f * 1.04, 0.16, 'triangle', 0.055, i * 0.05);
      });
    },
    catCatch: (combo = 1) => {
      const boost = Math.min(4, Math.max(1, combo));
      const f1 = 520 + (boost - 1) * 90;
      tone(f1, f1 * 1.24, 0.1, 'sine', 0.058);
      tone(f1 * 1.35, f1 * 1.48, 0.12, 'triangle', 0.042, 0.055);
    },
    goldenCatch: () => {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
        tone(f, f * 1.02, 0.17, 'sine', 0.06, i * 0.05);
      });
    },
    hazardBonk: () => {
      tone(310, 145, 0.18, 'triangle', 0.075);
      tone(210, 115, 0.2, 'sine', 0.055, 0.07);
    },
    levelClear: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, f * 1.02, 0.22, 'sine', 0.06, i * 0.07);
      });
    },
  };

  // ============================================================
  // Theme Palette Helper (Cozy Light, Starry Dark, Holiday, Purple)
  // ============================================================
  function getArcadeTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme === 'dark';
    const vibe = root.dataset.vibe || 'cozy';

    if (vibe === 'holiday') {
      return dark
        ? {
            dark: true,
            vibe,
            skyTop: '#0d1f1c',
            skyBot: '#18322c',
            ground: '#214239',
            groundTrim: '#ff7b89',
            pillarFill: '#fff4f2',
            pillarStripe: '#e54b5e',
            pillarBorder: '#ffd166',
            accent: '#ff6b7a',
            accent2: '#4cd995',
            mochiFill: '#ffb3c6',
            mochiStroke: '#ff6b8b',
            paddleA: '#ff6b7a',
            paddleB: '#4cd995',
            text: '#fff5f0',
            subText: '#b8dbd0',
            brickPalette: ['#ff6b7a', '#4cd995', '#ffd166', '#ff9f6e', '#a8e6cf', '#f7b2d9'],
          }
        : {
            dark: false,
            vibe,
            skyTop: '#f3fbf7',
            skyBot: '#fff5f2',
            ground: '#e2f2e9',
            groundTrim: '#e55365',
            pillarFill: '#ffffff',
            pillarStripe: '#e55365',
            pillarBorder: '#2fa36b',
            accent: '#e55365',
            accent2: '#2fa36b',
            mochiFill: '#ff9cb5',
            mochiStroke: '#e55365',
            paddleA: '#e55365',
            paddleB: '#2fa36b',
            text: '#2c3c35',
            subText: '#5e7a6d',
            brickPalette: ['#ff7588', '#52cf93', '#ffcf66', '#ff9e7d', '#7fd8be', '#f79ec4'],
          };
    }

    if (vibe === 'purple-sector') {
      return dark
        ? {
            dark: true,
            vibe,
            skyTop: '#100820',
            skyBot: '#211142',
            ground: '#2a1654',
            groundTrim: '#c77dff',
            pillarFill: '#241447',
            pillarStripe: '#c77dff',
            pillarBorder: '#e0aaff',
            accent: '#c77dff',
            accent2: '#72efdd',
            mochiFill: '#e0aaff',
            mochiStroke: '#b565ff',
            paddleA: '#b5179e',
            paddleB: '#9d4edd',
            text: '#f5ebff',
            subText: '#c5b0e8',
            brickPalette: ['#c77dff', '#f72585', '#72efdd', '#9d4edd', '#ff9ebb', '#80ed99'],
          }
        : {
            dark: false,
            vibe,
            skyTop: '#f7f1ff',
            skyBot: '#efe4ff',
            ground: '#e2d0ff',
            groundTrim: '#9d4edd',
            pillarFill: '#d8beff',
            pillarStripe: '#9d4edd',
            pillarBorder: '#7b2cbf',
            accent: '#9d4edd',
            accent2: '#ff6ba9',
            mochiFill: '#d7a8ff',
            mochiStroke: '#8d3be0',
            paddleA: '#9d4edd',
            paddleB: '#f72585',
            text: '#321e54',
            subText: '#6f539c',
            brickPalette: ['#b47cff', '#ff7eb6', '#72d8e8', '#c792ff', '#ffb3d9', '#8be0b8'],
          };
    }

    // Default Cozy Light / Starry Dark
    return dark
      ? {
          dark: true,
          vibe: 'cozy',
          skyTop: '#17122a',
          skyBot: '#281d42',
          ground: '#332452',
          groundTrim: '#ff8fab',
          pillarFill: '#3b2b5e',
          pillarStripe: '#ff8fab',
          pillarBorder: '#ff8fab',
          accent: '#ff8fab',
          accent2: '#ffd166',
          mochiFill: '#ffb3c6',
          mochiStroke: '#ff7597',
          paddleA: '#ff7597',
          paddleB: '#c59eff',
          text: '#fff5f8',
          subText: '#c9bad9',
          brickPalette: ['#ff8fab', '#ffb48a', '#ffe082', '#7be3b5', '#82d4ff', '#c59eff'],
        }
      : {
          dark: false,
          vibe: 'cozy',
          skyTop: '#fff5f8',
          skyBot: '#ffeef4',
          ground: '#f9dde7',
          groundTrim: '#ff7792',
          pillarFill: '#ffd6e2',
          pillarStripe: '#ff9ebb',
          pillarBorder: '#ff7792',
          accent: '#ff7792',
          accent2: '#ffb085',
          mochiFill: '#ff9fb8',
          mochiStroke: '#ff668a',
          paddleA: '#ff7792',
          paddleB: '#ffa680',
          text: '#4a3242',
          subText: '#87687c',
          brickPalette: ['#ff8fab', '#ffb085', '#ffd972', '#7adcb2', '#82ccff', '#bfa1ff'],
        };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function getCanvasCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  }

  // ============================================================
  // GAME 4: 🐦 FLAPPY MOCHI (Endless Flyer + Iced Coffee Bonus)
  // ============================================================
  const flappyCanvas = document.getElementById('flappyCanvas');
  if (flappyCanvas) {
    const fCtx = flappyCanvas.getContext('2d');
    const fScoreEl = document.getElementById('flappyScore');
    const fCoffeeBadge = document.getElementById('flappyCoffeeBadge');
    const fStartBtn = document.getElementById('flappyStartBtn');
    const fRestartBtn = document.getElementById('flappyRestartBtn');
    const fOverlay = document.getElementById('flappyOverlay');
    const fOverlayBadge = document.getElementById('flappyOverlayBadge');
    const fOverlayTitle = document.getElementById('flappyOverlayTitle');
    const fOverlayText = document.getElementById('flappyOverlayText');
    const fOverlayBtn = document.getElementById('flappyOverlayBtn');

    const FW = flappyCanvas.width;  // 400
    const FH = flappyCanvas.height; // 460
    const GROUND_H = 44;

    const flappy = {
      phase: 'ready', // 'ready' | 'playing' | 'paused' | 'over'
      rafId: null,
      lastTs: 0,
      time: 0,
      overCooldown: 0,
      mochi: { x: 108, y: 205, vy: 0, r: 17 },
      pipes: [],
      particles: [],
      popups: [],
      spawnTimer: 0,
      score: 0,
      pipesPassed: 0,
      coffeesGrabbed: 0,
      badgeTimer: null,
      clouds: [
        { x: 60, y: 74, s: 1 },
        { x: 210, y: 112, s: 0.85 },
        { x: 340, y: 64, s: 0.92 },
      ],
    };

    function stopFlappyRaf() {
      if (flappy.rafId) {
        cancelAnimationFrame(flappy.rafId);
        flappy.rafId = null;
      }
    }

    function resetFlappy(showStartOverlay = false) {
      stopFlappyRaf();
      clearTimeout(flappy.badgeTimer);
      if (fCoffeeBadge) fCoffeeBadge.hidden = true;

      flappy.phase = 'ready';
      flappy.time = 0;
      flappy.overCooldown = 0;
      flappy.mochi = { x: 108, y: 205, vy: 0, r: 17 };
      flappy.pipes = [];
      flappy.particles = [];
      flappy.popups = [];
      flappy.spawnTimer = 0.55;
      flappy.score = 0;
      flappy.pipesPassed = 0;
      flappy.coffeesGrabbed = 0;
      fScoreEl.textContent = '0';
      fStartBtn.textContent = '▶ Flap';

      if (showStartOverlay) {
        fOverlayBadge.hidden = true;
        fOverlayTitle.textContent = '🐦 Flappy Mochi';
        fOverlayText.textContent = 'Tap, click, or press Space / Up to glide through pastel pillars & grab bonus 🧊 iced coffees (+3)!';
        fOverlayBtn.textContent = '▶ Tap / Space to Start';
        fOverlay.hidden = false;
      } else {
        fOverlay.hidden = true;
      }

      drawFlappy();
    }

    function spawnFlappyParticles(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 110;
        flappy.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 2.5 + Math.random() * 3.5,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    }

    function spawnPipe() {
      const gapH = Math.max(126, 146 - Math.min(20, flappy.pipesPassed * 0.7));
      const minTop = 58;
      const maxTop = FH - GROUND_H - gapH - 58;
      const topH = minTop + Math.random() * Math.max(20, maxTop - minTop);
      const hasCoffee = Math.random() < 0.36;
      flappy.pipes.push({
        x: FW + 30,
        w: 58,
        topH,
        gapH,
        passed: false,
        coffee: hasCoffee
          ? {
              offsetY: topH + gapH * (0.35 + Math.random() * 0.3),
              taken: false,
            }
          : null,
      });
    }

    function flapMochi() {
      if (flappy.phase === 'over') {
        if (flappy.overCooldown > 0) return;
        resetFlappy(false);
      }

      if (flappy.phase === 'paused') {
        flappy.phase = 'playing';
        fOverlay.hidden = true;
        fStartBtn.textContent = '❚❚ Pause';
      } else if (flappy.phase === 'ready') {
        flappy.phase = 'playing';
        fOverlay.hidden = true;
        fStartBtn.textContent = '❚❚ Pause';
      }

      flappy.mochi.vy = -332;
      SFX.flap();
      spawnFlappyParticles(flappy.mochi.x - 10, flappy.mochi.y + 8, '#ffffff', 5);

      if (!flappy.rafId) {
        flappy.lastTs = performance.now();
        flappy.rafId = requestAnimationFrame(flappyLoop);
      }
    }

    function pauseFlappy(silent = false) {
      if (flappy.phase !== 'playing') {
        stopFlappyRaf();
        return;
      }
      stopFlappyRaf();
      flappy.phase = 'paused';
      fStartBtn.textContent = '▶ Resume';
      fOverlayBadge.hidden = true;
      fOverlayTitle.textContent = '⏸ Flappy Paused';
      fOverlayText.textContent = 'Take a cozy breather — tap or press Space to keep gliding!';
      fOverlayBtn.textContent = '▶ Resume Glide';
      fOverlay.hidden = false;
      if (!silent) SFX.paddleBounce();
      drawFlappy();
    }

    function endFlappy() {
      stopFlappyRaf();
      flappy.phase = 'over';
      flappy.overCooldown = 0.45;
      SFX.hazardBonk();
      fStartBtn.textContent = '▶ Flap';

      const detail = `${flappy.pipesPassed} pillars • ${flappy.coffeesGrabbed} 🧊 coffees`;
      const isBest = arcade() ? arcade().recordScore('flappy', flappy.score, { detail }) : false;

      fOverlayBadge.hidden = !isBest || flappy.score === 0;
      fOverlayTitle.textContent = isBest && flappy.score > 0 ? '🏆 Sky Mochi Record!' : '🍡 Soft Bonk!';
      fOverlayText.textContent = `Score: ${flappy.score} pts (${detail})`;
      fOverlayBtn.textContent = '↺ Fly Again';
      fOverlay.hidden = false;
      drawFlappy();

      // Tick down brief anti-accidental-restart cooldown cleanly
      const cdStart = performance.now();
      const cdTick = (now) => {
        if (flappy.phase !== 'over') return;
        flappy.overCooldown = Math.max(0, 0.45 - (now - cdStart) / 1000);
        if (flappy.overCooldown > 0) requestAnimationFrame(cdTick);
      };
      requestAnimationFrame(cdTick);
    }

    function flappyLoop(now) {
      if (flappy.phase !== 'playing') {
        flappy.rafId = null;
        return;
      }
      const dt = Math.min(0.035, Math.max(0.001, (now - flappy.lastTs) / 1000));
      flappy.lastTs = now;
      flappy.time += dt;

      // Scroll clouds
      flappy.clouds.forEach((c) => {
        c.x -= 18 * c.s * dt;
        if (c.x < -60) c.x = FW + 60;
      });

      // Mochi physics (fair & cozy gravity)
      const gravity = 920;
      flappy.mochi.vy = Math.min(460, flappy.mochi.vy + gravity * dt);
      flappy.mochi.y += flappy.mochi.vy * dt;

      if (flappy.mochi.y - flappy.mochi.r < 2) {
        flappy.mochi.y = flappy.mochi.r + 2;
        flappy.mochi.vy = 0;
      }

      // Ground check
      if (flappy.mochi.y + flappy.mochi.r >= FH - GROUND_H) {
        flappy.mochi.y = FH - GROUND_H - flappy.mochi.r;
        endFlappy();
        return;
      }

      // Spawn & move pillars
      const pipeSpeed = Math.min(198, 146 + flappy.pipesPassed * 1.8);
      flappy.spawnTimer -= dt;
      if (flappy.spawnTimer <= 0) {
        spawnPipe();
        flappy.spawnTimer = Math.max(1.22, 1.56 - flappy.pipesPassed * 0.012);
      }

      const hitR = flappy.mochi.r - 3.5; // forgiving cozy hitbox
      for (let i = flappy.pipes.length - 1; i >= 0; i--) {
        const p = flappy.pipes[i];
        p.x -= pipeSpeed * dt;

        // Score pillar pass
        if (!p.passed && p.x + p.w < flappy.mochi.x) {
          p.passed = true;
          flappy.pipesPassed += 1;
          flappy.score += 1;
          fScoreEl.textContent = String(flappy.score);
          SFX.scorePip();
        }

        // Bonus Iced Coffee pickup (+3 pts)
        if (p.coffee && !p.coffee.taken) {
          const cx = p.x + p.w / 2;
          const cy = p.coffee.offsetY + Math.sin(flappy.time * 4 + p.x * 0.02) * 5;
          if (Math.hypot(flappy.mochi.x - cx, flappy.mochi.y - cy) < flappy.mochi.r + 15) {
            p.coffee.taken = true;
            flappy.coffeesGrabbed += 1;
            flappy.score += 3;
            fScoreEl.textContent = String(flappy.score);
            SFX.coffeeBonus();
            spawnFlappyParticles(cx, cy, '#ffd166', 12);
            flappy.popups.push({ x: cx, y: cy - 8, text: '+3 🧊', life: 0.9 });
            if (fCoffeeBadge) {
              fCoffeeBadge.hidden = false;
              clearTimeout(flappy.badgeTimer);
              flappy.badgeTimer = setTimeout(() => {
                fCoffeeBadge.hidden = true;
              }, 1400);
            }
          }
        }

        // Pillar collision
        const inX = flappy.mochi.x + hitR > p.x && flappy.mochi.x - hitR < p.x + p.w;
        if (inX) {
          if (flappy.mochi.y - hitR < p.topH || flappy.mochi.y + hitR > p.topH + p.gapH) {
            endFlappy();
            return;
          }
        }

        if (p.x + p.w < -24) {
          flappy.pipes.splice(i, 1);
        }
      }

      // Particles & popups
      for (let i = flappy.particles.length - 1; i >= 0; i--) {
        const pt = flappy.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) flappy.particles.splice(i, 1);
      }
      for (let i = flappy.popups.length - 1; i >= 0; i--) {
        const pop = flappy.popups[i];
        pop.y -= 36 * dt;
        pop.life -= dt;
        if (pop.life <= 0) flappy.popups.splice(i, 1);
      }

      drawFlappy();
      flappy.rafId = requestAnimationFrame(flappyLoop);
    }

    function drawPillarBody(x, y, w, h, th, isTop) {
      if (h <= 0) return;
      fCtx.save();
      drawRoundedRect(fCtx, x, y, w, h, 10);
      fCtx.fillStyle = th.pillarFill;
      fCtx.fill();
      fCtx.clip();

      if (th.vibe === 'holiday') {
        // Festive candy-cane diagonal stripes!
        fCtx.strokeStyle = th.pillarStripe;
        fCtx.lineWidth = 10;
        for (let sy = y - w; sy < y + h + w; sy += 24) {
          fCtx.beginPath();
          fCtx.moveTo(x - 6, sy);
          fCtx.lineTo(x + w + 6, sy + w * 0.65);
          fCtx.stroke();
        }
      } else if (th.vibe === 'purple-sector') {
        // Sleek neon vertical highlight beam
        const grad = fCtx.createLinearGradient(x, y, x + w, y);
        grad.addColorStop(0, 'rgba(199, 125, 255, 0.35)');
        grad.addColorStop(0.5, 'rgba(114, 239, 221, 0.14)');
        grad.addColorStop(1, 'rgba(199, 125, 255, 0.35)');
        fCtx.fillStyle = grad;
        fCtx.fillRect(x, y, w, h);
      } else {
        // Soft pastel vertical highlight
        fCtx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        fCtx.fillRect(x + 7, y, 10, h);
      }
      fCtx.restore();

      // Pillar border + glowing cap
      fCtx.save();
      if (th.vibe === 'purple-sector') {
        fCtx.shadowColor = th.pillarBorder;
        fCtx.shadowBlur = 10;
      }
      drawRoundedRect(fCtx, x, y, w, h, 10);
      fCtx.strokeStyle = th.pillarBorder;
      fCtx.lineWidth = 2.2;
      fCtx.stroke();

      const capY = isTop ? y + h - 18 : y;
      drawRoundedRect(fCtx, x - 4, capY, w + 8, 18, 8);
      fCtx.fillStyle = th.vibe === 'holiday' ? th.accent2 : th.pillarBorder;
      fCtx.fill();
      fCtx.restore();
    }

    function drawFlappy() {
      const th = getArcadeTheme();
      const sky = fCtx.createLinearGradient(0, 0, 0, FH);
      sky.addColorStop(0, th.skyTop);
      sky.addColorStop(1, th.skyBot);
      fCtx.fillStyle = sky;
      fCtx.fillRect(0, 0, FW, FH);

      // Soft twinkling stars (dark/purple) or fluffy clouds (light)
      fCtx.save();
      if (th.dark || th.vibe === 'purple-sector') {
        fCtx.fillStyle = th.vibe === 'purple-sector' ? 'rgba(224, 170, 255, 0.55)' : 'rgba(255, 245, 214, 0.55)';
        for (let i = 0; i < 18; i++) {
          const sx = (i * 73 + 21) % FW;
          const sy = (i * 47 + 19) % (FH - GROUND_H - 40);
          fCtx.beginPath();
          fCtx.arc(sx, sy, (i % 3 === 0 ? 2 : 1.2), 0, Math.PI * 2);
          fCtx.fill();
        }
      }
      flappy.clouds.forEach((c) => {
        fCtx.fillStyle = th.dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.72)';
        fCtx.beginPath();
        fCtx.arc(c.x, c.y, 18 * c.s, 0, Math.PI * 2);
        fCtx.arc(c.x + 16 * c.s, c.y - 6 * c.s, 15 * c.s, 0, Math.PI * 2);
        fCtx.arc(c.x + 32 * c.s, c.y, 16 * c.s, 0, Math.PI * 2);
        fCtx.fill();
      });
      fCtx.restore();

      // Pillars & Iced Coffee pickups
      flappy.pipes.forEach((p) => {
        drawPillarBody(p.x, -4, p.w, p.topH + 4, th, true);
        const botY = p.topH + p.gapH;
        drawPillarBody(p.x, botY, p.w, FH - GROUND_H - botY + 6, th, false);

        if (p.coffee && !p.coffee.taken) {
          const cx = p.x + p.w / 2;
          const cy = p.coffee.offsetY + Math.sin(flappy.time * 4 + p.x * 0.02) * 5;
          fCtx.save();
          fCtx.beginPath();
          fCtx.arc(cx, cy, 15, 0, Math.PI * 2);
          fCtx.fillStyle = 'rgba(255, 209, 102, 0.24)';
          fCtx.fill();
          fCtx.font = '20px "Fredoka", sans-serif';
          fCtx.textAlign = 'center';
          fCtx.textBaseline = 'middle';
          fCtx.fillText('🧊', cx, cy + 1);
          fCtx.restore();
        }
      });

      // Ground strip
      fCtx.fillStyle = th.ground;
      fCtx.fillRect(0, FH - GROUND_H, FW, GROUND_H);
      fCtx.fillStyle = th.groundTrim;
      fCtx.fillRect(0, FH - GROUND_H, FW, 4);

      // Particles
      flappy.particles.forEach((pt) => {
        fCtx.save();
        fCtx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        fCtx.fillStyle = pt.color;
        fCtx.beginPath();
        fCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.restore();
      });

      // Blushing Flappy Mochi
      const mx = flappy.mochi.x;
      const my = flappy.mochi.y;
      const tilt = Math.max(-0.45, Math.min(0.65, flappy.mochi.vy / 520));
      fCtx.save();
      fCtx.translate(mx, my);
      fCtx.rotate(tilt);

      // Cute tiny wing
      fCtx.fillStyle = '#ffffff';
      fCtx.beginPath();
      fCtx.ellipse(-12, 2 + (flappy.mochi.vy < 0 ? 3 : -2), 8, 5, -0.3, 0, Math.PI * 2);
      fCtx.fill();

      // Mochi squish body
      if (th.vibe === 'purple-sector') {
        fCtx.shadowColor = th.accent;
        fCtx.shadowBlur = 12;
      }
      fCtx.fillStyle = th.mochiFill;
      fCtx.strokeStyle = th.mochiStroke;
      fCtx.lineWidth = 2.2;
      fCtx.beginPath();
      fCtx.ellipse(0, 0, 18.5, 16, 0, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.stroke();
      fCtx.shadowBlur = 0;

      // Tiny strawberry leaf on top
      fCtx.fillStyle = '#52c987';
      fCtx.beginPath();
      fCtx.ellipse(-3, -15, 5, 2.8, -0.4, 0, Math.PI * 2);
      fCtx.ellipse(3, -15, 5, 2.8, 0.4, 0, Math.PI * 2);
      fCtx.fill();

      // Glossy kawaii eyes & blush
      fCtx.fillStyle = '#3a2234';
      fCtx.beginPath();
      fCtx.arc(-4.5, -2, 2.5, 0, Math.PI * 2);
      fCtx.arc(6.5, -2, 2.5, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.fillStyle = '#ffffff';
      fCtx.beginPath();
      fCtx.arc(-5.2, -2.9, 0.9, 0, Math.PI * 2);
      fCtx.arc(5.8, -2.9, 0.9, 0, Math.PI * 2);
      fCtx.fill();

      fCtx.fillStyle = 'rgba(255, 86, 128, 0.45)';
      fCtx.beginPath();
      fCtx.ellipse(-9, 3, 3.6, 2, 0, 0, Math.PI * 2);
      fCtx.ellipse(10, 3, 3.6, 2, 0, 0, Math.PI * 2);
      fCtx.fill();

      fCtx.strokeStyle = '#3a2234';
      fCtx.lineWidth = 1.6;
      fCtx.beginPath();
      fCtx.arc(1, 2.2, 2.6, 0.1 * Math.PI, 0.9 * Math.PI);
      fCtx.stroke();
      fCtx.restore();

      // Score popups
      flappy.popups.forEach((pop) => {
        fCtx.save();
        fCtx.globalAlpha = Math.max(0, pop.life);
        fCtx.font = '700 15px "Fredoka", sans-serif';
        fCtx.textAlign = 'center';
        fCtx.fillStyle = th.accent2;
        fCtx.fillText(pop.text, pop.x, pop.y);
        fCtx.restore();
      });

      // Live score watermark on canvas while flying
      if (flappy.phase === 'playing') {
        fCtx.save();
        fCtx.font = '700 28px "Fredoka", sans-serif';
        fCtx.textAlign = 'center';
        fCtx.fillStyle = th.text;
        fCtx.globalAlpha = 0.86;
        fCtx.fillText(String(flappy.score), FW / 2, 42);
        fCtx.restore();
      }
    }

    flappyCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      flapMochi();
    });
    fOverlayBtn.addEventListener('click', () => {
      fOverlayBtn.blur();
      flapMochi();
    });
    fStartBtn.addEventListener('click', () => {
      fStartBtn.blur();
      if (flappy.phase === 'playing') pauseFlappy(false);
      else flapMochi();
    });
    fRestartBtn.addEventListener('click', () => {
      fRestartBtn.blur();
      resetFlappy(false);
      flapMochi();
    });

    if (arcade()) {
      arcade().registerGame('flappy', {
        pause: (silent) => pauseFlappy(silent),
        draw: () => drawFlappy(),
        onKeyDown: (e) => {
          if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            if (!e.repeat) flapMochi();
          }
        },
      });
    }

    resetFlappy(true);
  }

  // ============================================================
  // GAME 5: 🧱 MOCHI BRICK BREAKER (Breakout + 3 Cozy Power-Ups)
  // ============================================================
  const breakerCanvas = document.getElementById('breakerCanvas');
  if (breakerCanvas) {
    const bCtx = breakerCanvas.getContext('2d');
    const bScoreEl = document.getElementById('breakerScore');
    const bLevelEl = document.getElementById('breakerLevel');
    const bLivesEl = document.getElementById('breakerLives');
    const bPowerBadge = document.getElementById('breakerPowerBadge');
    const bStartBtn = document.getElementById('breakerStartBtn');
    const bRestartBtn = document.getElementById('breakerRestartBtn');
    const bOverlay = document.getElementById('breakerOverlay');
    const bOverlayBadge = document.getElementById('breakerOverlayBadge');
    const bOverlayTitle = document.getElementById('breakerOverlayTitle');
    const bOverlayText = document.getElementById('breakerOverlayText');
    const bOverlayBtn = document.getElementById('breakerOverlayBtn');

    const BW = breakerCanvas.width;  // 420
    const BH = breakerCanvas.height; // 460

    const br = {
      phase: 'ready', // 'ready' | 'playing' | 'paused' | 'over'
      rafId: null,
      lastTs: 0,
      score: 0,
      level: 1,
      lives: 3,
      bricksCleared: 0,
      paddle: { x: BW / 2 - 48, y: BH - 34, w: 96, baseW: 96, h: 14 },
      keys: { left: false, right: false },
      balls: [],
      bricks: [],
      capsules: [],
      particles: [],
      wideTimer: 0,
      shieldTimer: 0,
    };

    function stopBreakerRaf() {
      if (br.rafId) {
        cancelAnimationFrame(br.rafId);
        br.rafId = null;
      }
    }

    function syncBreakerHud() {
      bScoreEl.textContent = String(br.score);
      bLevelEl.textContent = String(br.level);
      bLivesEl.textContent = '❤️'.repeat(Math.max(0, br.lives)) || '💔';
      if (bPowerBadge) {
        const active = [];
        if (br.wideTimer > 0) active.push(`↔ Wide ${Math.ceil(br.wideTimer)}s`);
        if (br.shieldTimer > 0) active.push(`🛡️ Shield ${Math.ceil(br.shieldTimer)}s`);
        if (br.balls.length > 1) active.push(`✦ ${br.balls.length}x Orbs`);
        if (active.length) {
          bPowerBadge.textContent = active.join(' • ');
          bPowerBadge.hidden = false;
        } else {
          bPowerBadge.hidden = true;
        }
      }
    }

    function buildBreakerBricks(level) {
      br.bricks = [];
      const rows = Math.min(6, 4 + Math.floor((level - 1) / 1));
      const cols = 7;
      const padX = 16;
      const gap = 7;
      const brickW = (BW - padX * 2 - gap * (cols - 1)) / cols;
      const brickH = 22;
      const topOffset = 46;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          // Gentle cozy pattern variation on higher levels
          if (level % 2 === 0 && (r + c) % 5 === 0 && r > 0) continue;
          const hp = level >= 2 && r === 0 ? 2 : 1;
          br.bricks.push({
            x: padX + c * (brickW + gap),
            y: topOffset + r * (brickH + gap),
            w: brickW,
            h: brickH,
            row: r,
            hp,
            maxHp: hp,
          });
        }
      }
    }

    function dockNewBall() {
      br.balls = [
        {
          x: br.paddle.x + br.paddle.w / 2,
          y: br.paddle.y - 9,
          vx: 0,
          vy: 0,
          r: 8,
          docked: true,
        },
      ];
    }

    function launchDockedBalls() {
      const baseSpeed = Math.min(355, 265 + (br.level - 1) * 18);
      br.balls.forEach((b) => {
        if (b.docked) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.65;
          b.vx = Math.cos(angle) * baseSpeed;
          b.vy = Math.sin(angle) * baseSpeed;
          b.docked = false;
          SFX.paddleBounce();
        }
      });
    }

    function resetBreaker(showOverlay = false) {
      stopBreakerRaf();
      br.phase = 'ready';
      br.score = 0;
      br.level = 1;
      br.lives = 3;
      br.bricksCleared = 0;
      br.wideTimer = 0;
      br.shieldTimer = 0;
      br.paddle = { x: BW / 2 - 48, y: BH - 34, w: 96, baseW: 96, h: 14 };
      br.keys.left = false;
      br.keys.right = false;
      br.capsules = [];
      br.particles = [];
      buildBreakerBricks(1);
      dockNewBall();
      syncBreakerHud();
      bStartBtn.textContent = '▶ Play';

      if (showOverlay) {
        bOverlayBadge.hidden = true;
        bOverlayTitle.textContent = '🧱 Mochi Brick Breaker';
        bOverlayText.textContent = 'Bounce the mochi orb to clear pastry bricks & catch ↔ Wide, ✦ Multi-Ball, and 🛡️ Shield capsules!';
        bOverlayBtn.textContent = '▶ Start Breaking';
        bOverlay.hidden = false;
      } else {
        bOverlay.hidden = true;
      }
      drawBreaker();
    }

    function startBreaker() {
      if (br.phase === 'over') {
        resetBreaker(false);
      }
      br.phase = 'playing';
      bOverlay.hidden = true;
      bStartBtn.textContent = '❚❚ Pause';
      launchDockedBalls();
      if (!br.rafId) {
        br.lastTs = performance.now();
        br.rafId = requestAnimationFrame(breakerLoop);
      }
    }

    function pauseBreaker(silent = false) {
      br.keys.left = false;
      br.keys.right = false;
      if (br.phase !== 'playing') {
        stopBreakerRaf();
        return;
      }
      stopBreakerRaf();
      br.phase = 'paused';
      bStartBtn.textContent = '▶ Resume';
      bOverlayBadge.hidden = true;
      bOverlayTitle.textContent = '⏸ Breaker Paused';
      bOverlayText.textContent = 'Your pastry board is waiting — click Resume to keep bouncing!';
      bOverlayBtn.textContent = '▶ Resume';
      bOverlay.hidden = false;
      if (!silent) SFX.paddleBounce();
      drawBreaker();
    }

    function endBreaker() {
      stopBreakerRaf();
      br.phase = 'over';
      br.keys.left = false;
      br.keys.right = false;
      SFX.hazardBonk();
      bStartBtn.textContent = '▶ Play';

      const detail = `Level ${br.level} • ${br.bricksCleared} bricks`;
      const isBest = arcade() ? arcade().recordScore('breaker', br.score, { detail }) : false;

      bOverlayBadge.hidden = !isBest || br.score === 0;
      bOverlayTitle.textContent = isBest && br.score > 0 ? '🏆 Pastry Breaker PB!' : '🍡 Board Complete!';
      bOverlayText.textContent = `Final score: ${br.score} pts (${detail})`;
      bOverlayBtn.textContent = '↺ Play Again';
      bOverlay.hidden = false;
      drawBreaker();
    }

    function spawnBreakerBurst(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 45 + Math.random() * 115;
        br.particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          r: 2.5 + Math.random() * 3,
          color,
          life: 0.45,
        });
      }
    }

    function maybeDropCapsule(x, y) {
      if (Math.random() > 0.22) return;
      const types = ['wide', 'multi', 'shield'];
      const type = types[Math.floor(Math.random() * types.length)];
      br.capsules.push({ x, y, w: 34, h: 18, vy: 118, type });
    }

    function applyBreakerPowerUp(type) {
      SFX.powerUp();
      if (type === 'wide') {
        br.wideTimer = 10;
        const center = br.paddle.x + br.paddle.w / 2;
        br.paddle.w = 136;
        br.paddle.x = Math.max(8, Math.min(BW - br.paddle.w - 8, center - br.paddle.w / 2));
        showToast('↔ Wide Paddle activated!');
      } else if (type === 'multi') {
        const src = br.balls[0];
        if (src && br.balls.length < 5) {
          const spd = Math.hypot(src.vx, src.vy) || 275;
          [-0.45, 0.45].forEach((offset) => {
            const ang = Math.atan2(src.vy || -260, src.vx || 80) + offset;
            br.balls.push({
              x: src.x,
              y: src.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 8,
              docked: false,
            });
          });
        }
        showToast('✦ Multi-Ball Mochi Orbs!');
      } else if (type === 'shield') {
        br.shieldTimer = 10;
        showToast('🛡️ Slow-Mo Cozy Shield active!');
      }
      syncBreakerHud();
    }

    function breakerLoop(now) {
      if (br.phase !== 'playing') {
        br.rafId = null;
        return;
      }
      const dt = Math.min(0.035, Math.max(0.001, (now - br.lastTs) / 1000));
      br.lastTs = now;

      // Power-up countdowns
      let hudDirty = false;
      if (br.wideTimer > 0) {
        br.wideTimer = Math.max(0, br.wideTimer - dt);
        if (br.wideTimer === 0) {
          const center = br.paddle.x + br.paddle.w / 2;
          br.paddle.w = br.paddle.baseW;
          br.paddle.x = Math.max(8, Math.min(BW - br.paddle.w - 8, center - br.paddle.w / 2));
        }
        hudDirty = true;
      }
      if (br.shieldTimer > 0) {
        br.shieldTimer = Math.max(0, br.shieldTimer - dt);
        hudDirty = true;
      }

      // Keyboard paddle slide
      const paddleSpeed = 390;
      if (br.keys.left) br.paddle.x -= paddleSpeed * dt;
      if (br.keys.right) br.paddle.x += paddleSpeed * dt;
      br.paddle.x = Math.max(8, Math.min(BW - br.paddle.w - 8, br.paddle.x));

      const speedFactor = br.shieldTimer > 0 ? 0.78 : 1;
      const th = getArcadeTheme();

      // Update balls
      for (let bi = br.balls.length - 1; bi >= 0; bi--) {
        const b = br.balls[bi];
        if (b.docked) {
          b.x = br.paddle.x + br.paddle.w / 2;
          b.y = br.paddle.y - b.r - 1;
          continue;
        }

        b.x += b.vx * speedFactor * dt;
        b.y += b.vy * speedFactor * dt;

        // Wall bounces
        if (b.x - b.r < 4) {
          b.x = 4 + b.r;
          b.vx = Math.abs(b.vx);
          SFX.paddleBounce();
        } else if (b.x + b.r > BW - 4) {
          b.x = BW - 4 - b.r;
          b.vx = -Math.abs(b.vx);
          SFX.paddleBounce();
        }
        if (b.y - b.r < 4) {
          b.y = 4 + b.r;
          b.vy = Math.abs(b.vy);
          SFX.paddleBounce();
        }

        // Paddle bounce
        if (
          b.vy > 0 &&
          b.y + b.r >= br.paddle.y &&
          b.y - b.r <= br.paddle.y + br.paddle.h &&
          b.x + b.r >= br.paddle.x &&
          b.x - b.r <= br.paddle.x + br.paddle.w
        ) {
          const rel = ((b.x - (br.paddle.x + br.paddle.w / 2)) / (br.paddle.w / 2));
          const clamped = Math.max(-0.92, Math.min(0.92, rel));
          const spd = Math.min(390, Math.hypot(b.vx, b.vy) * 1.015);
          const bounceAng = -Math.PI / 2 + clamped * 1.05;
          b.vx = Math.cos(bounceAng) * spd;
          b.vy = Math.sin(bounceAng) * spd;
          b.y = br.paddle.y - b.r - 1;
          SFX.paddleBounce();
          spawnBreakerBurst(b.x, br.paddle.y, th.accent, 5);
        }

        // Brick collisions
        for (let k = br.bricks.length - 1; k >= 0; k--) {
          const brick = br.bricks[k];
          const closestX = Math.max(brick.x, Math.min(b.x, brick.x + brick.w));
          const closestY = Math.max(brick.y, Math.min(b.y, brick.y + brick.h));
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          if (dx * dx + dy * dy <= b.r * b.r) {
            if (Math.abs(dx) > Math.abs(dy)) b.vx = -b.vx;
            else b.vy = -b.vy;

            brick.hp -= 1;
            const bColor = th.brickPalette[brick.row % th.brickPalette.length];
            SFX.brickPop(brick.row);
            spawnBreakerBurst(brick.x + brick.w / 2, brick.y + brick.h / 2, bColor, 8);

            if (brick.hp <= 0) {
              br.bricks.splice(k, 1);
              br.bricksCleared += 1;
              br.score += 10 + (5 - Math.min(5, brick.row)) * 2;
              maybeDropCapsule(brick.x + brick.w / 2, brick.y + brick.h / 2);
            } else {
              br.score += 5;
            }
            hudDirty = true;
            break;
          }
        }

        // Cozy Shield floor bounce or lost orb
        if (b.y + b.r >= BH - 8) {
          if (br.shieldTimer > 0) {
            b.y = BH - 10 - b.r;
            b.vy = -Math.abs(b.vy);
            SFX.paddleBounce();
            spawnBreakerBurst(b.x, BH - 8, th.accent2, 6);
          } else if (b.y - b.r > BH + 10) {
            br.balls.splice(bi, 1);
            hudDirty = true;
          }
        }
      }

      // Capsules update
      for (let ci = br.capsules.length - 1; ci >= 0; ci--) {
        const cap = br.capsules[ci];
        cap.y += cap.vy * dt;
        const hitPaddle =
          cap.y + cap.h / 2 >= br.paddle.y &&
          cap.y - cap.h / 2 <= br.paddle.y + br.paddle.h &&
          cap.x + cap.w / 2 >= br.paddle.x &&
          cap.x - cap.w / 2 <= br.paddle.x + br.paddle.w;

        if (hitPaddle) {
          applyBreakerPowerUp(cap.type);
          br.capsules.splice(ci, 1);
        } else if (cap.y > BH + 24) {
          br.capsules.splice(ci, 1);
        }
      }

      // Particles update
      for (let i = br.particles.length - 1; i >= 0; i--) {
        const pt = br.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) br.particles.splice(i, 1);
      }

      // Check board clear -> next progressive level!
      if (br.bricks.length === 0) {
        br.level += 1;
        br.score += 75;
        br.capsules = [];
        buildBreakerBricks(br.level);
        dockNewBall();
        SFX.levelClear();
        celebrate(42);
        showToast(`🎉 Level ${br.level - 1} Cleared! +75 bonus pts ✨`);
        syncBreakerHud();
      } else if (br.balls.length === 0) {
        br.lives -= 1;
        syncBreakerHud();
        if (br.lives <= 0) {
          endBreaker();
          return;
        }
        SFX.hazardBonk();
        dockNewBall();
      } else if (hudDirty) {
        syncBreakerHud();
      }

      drawBreaker();
      br.rafId = requestAnimationFrame(breakerLoop);
    }

    function drawBreaker() {
      const th = getArcadeTheme();
      const bg = bCtx.createLinearGradient(0, 0, 0, BH);
      bg.addColorStop(0, th.skyTop);
      bg.addColorStop(1, th.skyBot);
      bCtx.fillStyle = bg;
      bCtx.fillRect(0, 0, BW, BH);

      // Cozy Shield glowing barrier
      if (br.shieldTimer > 0) {
        bCtx.save();
        bCtx.strokeStyle = th.accent2;
        bCtx.lineWidth = 4;
        bCtx.shadowColor = th.accent2;
        bCtx.shadowBlur = 12;
        bCtx.beginPath();
        bCtx.moveTo(10, BH - 8);
        bCtx.lineTo(BW - 10, BH - 8);
        bCtx.stroke();
        bCtx.restore();
      }

      // Pastel Pastry Bricks
      br.bricks.forEach((brick) => {
        const fill = th.brickPalette[brick.row % th.brickPalette.length];
        bCtx.save();
        drawRoundedRect(bCtx, brick.x, brick.y, brick.w, brick.h, 7);
        bCtx.fillStyle = fill;
        bCtx.fill();

        // Frosting top sheen
        drawRoundedRect(bCtx, brick.x + 3, brick.y + 3, brick.w - 6, 5, 3);
        bCtx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        bCtx.fill();

        // 2-HP armored frosted border
        if (brick.hp > 1) {
          drawRoundedRect(bCtx, brick.x + 1, brick.y + 1, brick.w - 2, brick.h - 2, 7);
          bCtx.strokeStyle = '#ffffff';
          bCtx.lineWidth = 2.2;
          bCtx.stroke();
        }
        bCtx.restore();
      });

      // Falling Power-Up Capsules
      br.capsules.forEach((cap) => {
        bCtx.save();
        const cFill = cap.type === 'wide' ? '#7be3b5' : cap.type === 'multi' ? '#ffd166' : '#c59eff';
        const icon = cap.type === 'wide' ? '↔' : cap.type === 'multi' ? '✦' : '🛡';
        drawRoundedRect(bCtx, cap.x - cap.w / 2, cap.y - cap.h / 2, cap.w, cap.h, 9);
        bCtx.fillStyle = cFill;
        bCtx.fill();
        bCtx.strokeStyle = '#ffffff';
        bCtx.lineWidth = 1.6;
        bCtx.stroke();
        bCtx.font = '700 12px "Fredoka", sans-serif';
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.fillStyle = '#2d1c36';
        bCtx.fillText(icon, cap.x, cap.y + 0.5);
        bCtx.restore();
      });

      // Glowing Pastel Paddle
      bCtx.save();
      const pGrad = bCtx.createLinearGradient(br.paddle.x, br.paddle.y, br.paddle.x + br.paddle.w, br.paddle.y);
      pGrad.addColorStop(0, th.paddleA);
      pGrad.addColorStop(1, th.paddleB);
      bCtx.shadowColor = th.accent;
      bCtx.shadowBlur = 12;
      drawRoundedRect(bCtx, br.paddle.x, br.paddle.y, br.paddle.w, br.paddle.h, 8);
      bCtx.fillStyle = pGrad;
      bCtx.fill();
      bCtx.shadowBlur = 0;
      drawRoundedRect(bCtx, br.paddle.x + 10, br.paddle.y + 3, br.paddle.w - 20, 3.5, 2);
      bCtx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      bCtx.fill();
      bCtx.restore();

      // Mochi Orbs
      br.balls.forEach((b) => {
        bCtx.save();
        bCtx.shadowColor = th.mochiStroke;
        bCtx.shadowBlur = 10;
        bCtx.fillStyle = '#ffffff';
        bCtx.strokeStyle = th.mochiStroke;
        bCtx.lineWidth = 2;
        bCtx.beginPath();
        bCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.stroke();
        bCtx.shadowBlur = 0;
        // Cute tiny blush dots on orb
        bCtx.fillStyle = th.mochiFill;
        bCtx.beginPath();
        bCtx.arc(b.x - 2.6, b.y + 1, 1.5, 0, Math.PI * 2);
        bCtx.arc(b.x + 2.6, b.y + 1, 1.5, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.restore();
      });

      // Particles
      br.particles.forEach((pt) => {
        bCtx.save();
        bCtx.globalAlpha = Math.max(0, pt.life / 0.45);
        bCtx.fillStyle = pt.color;
        bCtx.beginPath();
        bCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.restore();
      });

      // Prompt when ball is docked during active play
      if (br.phase === 'playing' && br.balls.some((b) => b.docked)) {
        bCtx.save();
        bCtx.font = '600 13px "Fredoka", sans-serif';
        bCtx.textAlign = 'center';
        bCtx.fillStyle = th.subText;
        bCtx.fillText('Tap or press Space to launch orb ✨', BW / 2, BH - 62);
        bCtx.restore();
      }
    }

    function movePaddleToClientX(clientX) {
      const { x } = getCanvasCoords(breakerCanvas, clientX, 0);
      br.paddle.x = Math.max(8, Math.min(BW - br.paddle.w - 8, x - br.paddle.w / 2));
      if (br.phase === 'ready') drawBreaker();
    }

    breakerCanvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) {
        movePaddleToClientX(e.clientX);
      }
    });
    breakerCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      movePaddleToClientX(e.clientX);
      if (br.phase === 'playing') launchDockedBalls();
      else startBreaker();
    });
    breakerCanvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) {
        e.preventDefault();
        movePaddleToClientX(e.touches[0].clientX);
      }
    }, { passive: false });

    bOverlayBtn.addEventListener('click', () => {
      bOverlayBtn.blur();
      startBreaker();
    });
    bStartBtn.addEventListener('click', () => {
      bStartBtn.blur();
      if (br.phase === 'playing') pauseBreaker(false);
      else startBreaker();
    });
    bRestartBtn.addEventListener('click', () => {
      bRestartBtn.blur();
      resetBreaker(false);
      startBreaker();
    });

    if (arcade()) {
      arcade().registerGame('breaker', {
        pause: (silent) => pauseBreaker(silent),
        draw: () => drawBreaker(),
        onKeyDown: (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') br.keys.left = true;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') br.keys.right = true;
          else if (e.code === 'Space' && !e.repeat) {
            if (br.phase !== 'playing') startBreaker();
            else launchDockedBalls();
          }
        },
        onKeyUp: (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') br.keys.left = false;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') br.keys.right = false;
        },
      });
    }

    resetBreaker(true);
  }

  // ============================================================
  // GAME 6: 🐱 CAT TUNA CATCHER (Street Cat + Purr Combo + Magnet)
  // ============================================================
  const catcherCanvas = document.getElementById('catcherCanvas');
  if (catcherCanvas) {
    const cCtx = catcherCanvas.getContext('2d');
    const cScoreEl = document.getElementById('catcherScore');
    const cComboEl = document.getElementById('catcherCombo');
    const cLivesEl = document.getElementById('catcherLives');
    const cMagnetBadge = document.getElementById('catcherMagnetBadge');
    const cStartBtn = document.getElementById('catcherStartBtn');
    const cRestartBtn = document.getElementById('catcherRestartBtn');
    const cOverlay = document.getElementById('catcherOverlay');
    const cOverlayBadge = document.getElementById('catcherOverlayBadge');
    const cOverlayTitle = document.getElementById('catcherOverlayTitle');
    const cOverlayText = document.getElementById('catcherOverlayText');
    const cOverlayBtn = document.getElementById('catcherOverlayBtn');

    const CW = catcherCanvas.width;  // 420
    const CH = catcherCanvas.height; // 460
    const FLOOR_Y = CH - 36;

    // Preload custom illustrated calico street cat sprite (with seamless vector fallback)
    const catSprite = new Image();
    let catSpriteReady = false;
    catSprite.decoding = 'async';
    catSprite.onload = () => {
      catSpriteReady = true;
      drawCatcher();
    };
    catSprite.onerror = () => {
      catSpriteReady = false;
    };
    catSprite.src = './assets/cat-tuna-tin.png';

    const cat = {
      phase: 'ready', // 'ready' | 'playing' | 'paused' | 'over'
      rafId: null,
      lastTs: 0,
      time: 0,
      score: 0,
      lives: 3,
      streak: 0,
      bestCombo: 1,
      caughtCount: 0,
      magnetTimer: 0,
      moodTimer: 0,
      mood: 'idle', // 'idle' | 'happy' | 'bonk'
      invulnTimer: 0,
      spawnTimer: 0.4,
      x: CW / 2,
      w: 76,
      keys: { left: false, right: false },
      items: [],
      particles: [],
      popups: [],
    };

    function getComboMult(streak) {
      if (streak >= 12) return 4;
      if (streak >= 8) return 3;
      if (streak >= 4) return 2;
      return 1;
    }

    function stopCatcherRaf() {
      if (cat.rafId) {
        cancelAnimationFrame(cat.rafId);
        cat.rafId = null;
      }
    }

    function syncCatcherHud() {
      const mult = getComboMult(cat.streak);
      cScoreEl.textContent = String(cat.score);
      cComboEl.textContent = `x${mult}`;
      cLivesEl.textContent = '❤️'.repeat(Math.max(0, cat.lives)) || '💔';
      if (cMagnetBadge) {
        if (cat.magnetTimer > 0) {
          cMagnetBadge.textContent = `🔔 Magnet ${Math.ceil(cat.magnetTimer)}s`;
          cMagnetBadge.hidden = false;
        } else {
          cMagnetBadge.hidden = true;
        }
      }
    }

    function resetCatcher(showOverlay = false) {
      stopCatcherRaf();
      cat.phase = 'ready';
      cat.time = 0;
      cat.score = 0;
      cat.lives = 3;
      cat.streak = 0;
      cat.bestCombo = 1;
      cat.caughtCount = 0;
      cat.magnetTimer = 0;
      cat.moodTimer = 0;
      cat.mood = 'idle';
      cat.invulnTimer = 0;
      cat.spawnTimer = 0.4;
      cat.x = CW / 2;
      cat.keys.left = false;
      cat.keys.right = false;
      cat.items = [];
      cat.particles = [];
      cat.popups = [];
      syncCatcherHud();
      cStartBtn.textContent = '▶ Play';

      if (showOverlay) {
        cOverlayBadge.hidden = true;
        cOverlayTitle.textContent = '🐱 Cat Tuna Catcher';
        cOverlayText.textContent = 'Catch 🐟 Tuna (+10), ✨ Golden Salmon (+30), and 🔔 Magnet Bells — dodge 🥾 Rainboots & 🫘 Burnt Beans!';
        cOverlayBtn.textContent = '▶ Start Catching';
        cOverlay.hidden = false;
      } else {
        cOverlay.hidden = true;
      }
      drawCatcher();
    }

    function startCatcher() {
      if (cat.phase === 'over') {
        resetCatcher(false);
      }
      cat.phase = 'playing';
      cOverlay.hidden = true;
      cStartBtn.textContent = '❚❚ Pause';
      if (!cat.rafId) {
        cat.lastTs = performance.now();
        cat.rafId = requestAnimationFrame(catcherLoop);
      }
    }

    function pauseCatcher(silent = false) {
      cat.keys.left = false;
      cat.keys.right = false;
      if (cat.phase !== 'playing') {
        stopCatcherRaf();
        return;
      }
      stopCatcherRaf();
      cat.phase = 'paused';
      cStartBtn.textContent = '▶ Resume';
      cOverlayBadge.hidden = true;
      cOverlayTitle.textContent = '⏸ Kitty Nap Pause';
      cOverlayText.textContent = 'Your bowl of treats is safe — click Resume to keep catching!';
      cOverlayBtn.textContent = '▶ Resume Catching';
      cOverlay.hidden = false;
      if (!silent) SFX.paddleBounce();
      drawCatcher();
    }

    function endCatcher() {
      stopCatcherRaf();
      cat.phase = 'over';
      cat.keys.left = false;
      cat.keys.right = false;
      SFX.hazardBonk();
      cStartBtn.textContent = '▶ Play';

      const detail = `${cat.caughtCount} treats • max x${cat.bestCombo} combo`;
      const isBest = arcade() ? arcade().recordScore('catcher', cat.score, { detail }) : false;

      cOverlayBadge.hidden = !isBest || cat.score === 0;
      cOverlayTitle.textContent = isBest && cat.score > 0 ? '🏆 Top Alley Cat PB!' : '🐱 Full Kitty Tummy!';
      cOverlayText.textContent = `Final score: ${cat.score} pts (${detail})`;
      cOverlayBtn.textContent = '↺ Catch Again';
      cOverlay.hidden = false;
      drawCatcher();
    }

    function spawnCatcherParticles(x, y, color, count = 10, hearts = false) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 40 + Math.random() * 110;
        cat.particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 45,
          color,
          heart: hearts && i % 2 === 0,
          r: 2.8 + Math.random() * 3,
          life: 0.65,
        });
      }
    }

    function spawnCatcherItem() {
      const difficulty = Math.min(1.65, 1 + cat.score / 550);
      const roll = Math.random();
      let kind = 'tuna';
      if (roll < 0.09) kind = 'salmon';
      else if (roll < 0.145 && cat.magnetTimer <= 1) kind = 'bell';
      else if (roll < 0.28 + Math.min(0.12, cat.score / 2200)) kind = 'boot';
      else if (roll < 0.42 + Math.min(0.14, cat.score / 2000)) kind = 'bean';

      const baseVy = kind === 'salmon' ? 195 : kind === 'bell' ? 165 : kind === 'tuna' ? 155 : 172;
      cat.items.push({
        kind,
        x: 30 + Math.random() * (CW - 60),
        y: -22,
        vy: baseVy * difficulty * (0.9 + Math.random() * 0.24),
        rot: (Math.random() - 0.5) * 0.4,
        vRot: (Math.random() - 0.5) * 2.2,
        r: kind === 'salmon' ? 18 : 17,
      });
    }

    function catcherLoop(now) {
      if (cat.phase !== 'playing') {
        cat.rafId = null;
        return;
      }
      const dt = Math.min(0.035, Math.max(0.001, (now - cat.lastTs) / 1000));
      cat.lastTs = now;
      cat.time += dt;

      let hudDirty = false;
      if (cat.magnetTimer > 0) {
        cat.magnetTimer = Math.max(0, cat.magnetTimer - dt);
        hudDirty = true;
      }
      if (cat.moodTimer > 0) {
        cat.moodTimer = Math.max(0, cat.moodTimer - dt);
        if (cat.moodTimer === 0) cat.mood = 'idle';
      }
      if (cat.invulnTimer > 0) {
        cat.invulnTimer = Math.max(0, cat.invulnTimer - dt);
      }

      // Keyboard movement
      const speed = 385;
      if (cat.keys.left) cat.x -= speed * dt;
      if (cat.keys.right) cat.x += speed * dt;
      cat.x = Math.max(40, Math.min(CW - 40, cat.x));

      // Spawn timer (gentle speed scaling)
      cat.spawnTimer -= dt;
      if (cat.spawnTimer <= 0) {
        spawnCatcherItem();
        const interval = Math.max(0.42, 0.92 - cat.score * 0.00055);
        cat.spawnTimer = interval * (0.82 + Math.random() * 0.35);
      }

      const bowlY = FLOOR_Y - 22;
      const bowlHalfW = 40;

      for (let i = cat.items.length - 1; i >= 0; i--) {
        const it = cat.items[i];
        it.y += it.vy * dt;
        it.rot += it.vRot * dt;

        // Cozy Bell Magnet pulls tasty treats smoothly toward the bowl!
        if (cat.magnetTimer > 0 && (it.kind === 'tuna' || it.kind === 'salmon')) {
          const dx = cat.x - it.x;
          const dy = bowlY - it.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 175 && dist > 1) {
            it.x += (dx / dist) * 240 * dt;
            it.y += (dy / dist) * 90 * dt;
          }
        }

        // Catch collision with cat's bowl
        const caught =
          it.y + it.r >= bowlY - 12 &&
          it.y - it.r <= bowlY + 18 &&
          Math.abs(it.x - cat.x) <= bowlHalfW + it.r * 0.6;

        if (caught) {
          cat.items.splice(i, 1);

          if (it.kind === 'tuna' || it.kind === 'salmon') {
            cat.streak += 1;
            cat.caughtCount += 1;
            const mult = getComboMult(cat.streak);
            if (mult > cat.bestCombo) cat.bestCombo = mult;
            const basePts = it.kind === 'salmon' ? 30 : 10;
            const pts = basePts * mult;
            cat.score += pts;
            cat.mood = 'happy';
            cat.moodTimer = 0.45;

            if (it.kind === 'salmon') {
              SFX.goldenCatch();
              spawnCatcherParticles(it.x, bowlY - 8, '#ffd166', 14, true);
              cat.popups.push({ x: it.x, y: bowlY - 24, text: `+${pts} ✨`, color: '#ffd166', life: 0.95 });
            } else {
              SFX.catCatch(mult);
              spawnCatcherParticles(it.x, bowlY - 8, '#ff8fab', 8, false);
              cat.popups.push({
                x: it.x,
                y: bowlY - 20,
                text: mult > 1 ? `+${pts} (x${mult})` : `+${pts}`,
                color: '#7be3b5',
                life: 0.8,
              });
            }
            hudDirty = true;
          } else if (it.kind === 'bell') {
            cat.magnetTimer = 7;
            cat.mood = 'happy';
            cat.moodTimer = 0.6;
            SFX.powerUp();
            spawnCatcherParticles(it.x, bowlY - 10, '#ffd166', 14, true);
            cat.popups.push({ x: it.x, y: bowlY - 24, text: '🔔 Tuna Magnet!', color: '#ffd166', life: 1.0 });
            hudDirty = true;
          } else {
            // Hazard hit (Soggy Rainboot or Grumpy Burnt Bean)
            if (cat.invulnTimer <= 0) {
              cat.lives -= 1;
              cat.streak = 0;
              cat.mood = 'bonk';
              cat.moodTimer = 0.65;
              cat.invulnTimer = 1.0;
              SFX.hazardBonk();
              spawnCatcherParticles(cat.x, bowlY - 14, '#ff6b8b', 10, false);
              cat.popups.push({ x: cat.x, y: bowlY - 30, text: 'Bonk! -1 ❤️', color: '#ff6b8b', life: 0.95 });
              syncCatcherHud();
              if (cat.lives <= 0) {
                endCatcher();
                return;
              }
            }
          }
          continue;
        }

        // Missed item hitting floor
        if (it.y - it.r > FLOOR_Y + 8) {
          if (it.kind === 'tuna' && cat.streak > 0) {
            cat.streak = 0;
            hudDirty = true;
            cat.popups.push({ x: it.x, y: FLOOR_Y - 8, text: 'Combo reset', color: '#c9bad9', life: 0.7 });
          }
          cat.items.splice(i, 1);
        }
      }

      // Particles & popups
      for (let i = cat.particles.length - 1; i >= 0; i--) {
        const pt = cat.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 180 * dt;
        pt.life -= dt;
        if (pt.life <= 0) cat.particles.splice(i, 1);
      }
      for (let i = cat.popups.length - 1; i >= 0; i--) {
        const pop = cat.popups[i];
        pop.y -= 34 * dt;
        pop.life -= dt;
        if (pop.life <= 0) cat.popups.splice(i, 1);
      }

      if (hudDirty) syncCatcherHud();
      drawCatcher();
      cat.rafId = requestAnimationFrame(catcherLoop);
    }

    function drawFallingItem(it) {
      cCtx.save();
      cCtx.translate(it.x, it.y);
      cCtx.rotate(it.rot);

      if (it.kind === 'tuna') {
        // Cute pastel blue Tuna Tin
        drawRoundedRect(cCtx, -16, -11, 32, 22, 6);
        cCtx.fillStyle = '#82d4ff';
        cCtx.strokeStyle = '#3b82b6';
        cCtx.lineWidth = 1.8;
        cCtx.fill();
        cCtx.stroke();
        cCtx.fillStyle = '#ffffff';
        cCtx.fillRect(-13, -4, 26, 8);
        cCtx.font = '13px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🐟', 0, 0.5);
      } else if (it.kind === 'salmon') {
        // Rare Glowing Golden Salmon
        cCtx.shadowColor = '#ffd166';
        cCtx.shadowBlur = 14;
        cCtx.beginPath();
        cCtx.arc(0, 0, 17, 0, Math.PI * 2);
        cCtx.fillStyle = 'rgba(255, 209, 102, 0.34)';
        cCtx.fill();
        cCtx.shadowBlur = 0;
        cCtx.font = '22px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🍣', 0, 1);
      } else if (it.kind === 'bell') {
        // Cozy Bell Magnet Power-Up
        cCtx.shadowColor = '#ffd166';
        cCtx.shadowBlur = 12;
        cCtx.beginPath();
        cCtx.arc(0, 0, 16, 0, Math.PI * 2);
        cCtx.fillStyle = 'rgba(255, 220, 115, 0.32)';
        cCtx.fill();
        cCtx.shadowBlur = 0;
        cCtx.font = '20px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🔔', 0, 1);
      } else if (it.kind === 'boot') {
        // Soggy Rainboot hazard
        cCtx.beginPath();
        cCtx.arc(0, 0, 16, 0, Math.PI * 2);
        cCtx.fillStyle = 'rgba(130, 155, 190, 0.28)';
        cCtx.fill();
        cCtx.font = '21px sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('🥾', 0, 1);
      } else {
        // Grumpy Burnt Bean hazard
        cCtx.beginPath();
        cCtx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2);
        cCtx.fillStyle = '#4a3531';
        cCtx.strokeStyle = '#2b1b18';
        cCtx.lineWidth = 1.8;
        cCtx.fill();
        cCtx.stroke();
        // Grumpy eyebrows
        cCtx.strokeStyle = '#ff9aa2';
        cCtx.lineWidth = 1.8;
        cCtx.beginPath();
        cCtx.moveTo(-6, -3);
        cCtx.lineTo(-2, -1);
        cCtx.moveTo(6, -3);
        cCtx.lineTo(2, -1);
        cCtx.stroke();
        cCtx.beginPath();
        cCtx.arc(0, 4.5, 3, Math.PI * 1.15, Math.PI * 1.85);
        cCtx.stroke();
      }
      cCtx.restore();
    }

    function drawStreetCat(th) {
      const cx = cat.x;
      const cy = FLOOR_Y - 12;
      const blinkSkip = cat.invulnTimer > 0 && Math.floor(cat.invulnTimer * 14) % 2 === 0;
      if (blinkSkip) return;

      cCtx.save();
      cCtx.translate(cx, cy);

      // Magnet Aura Ring when Cozy Bell active
      if (cat.magnetTimer > 0) {
        cCtx.save();
        cCtx.strokeStyle = '#ffd166';
        cCtx.lineWidth = 2.4;
        cCtx.setLineDash([6, 5]);
        cCtx.beginPath();
        cCtx.arc(0, -24, 52 + Math.sin(cat.time * 8) * 4, 0, Math.PI * 2);
        cCtx.stroke();
        cCtx.restore();
      }

      // Custom Illustrated Calico Street Cat Sprite (crisp at canvas scale!)
      if (catSpriteReady && catSprite.naturalWidth > 0) {
        const spriteH = 74;
        const spriteW = Math.round((catSprite.naturalWidth / catSprite.naturalHeight) * spriteH);
        const hopY = cat.mood === 'happy' ? -5 * Math.sin((cat.moodTimer / 0.45) * Math.PI) : Math.sin(cat.time * 4.5) * 1.6;
        const scaleX = cat.mood === 'happy' ? 1.07 : 1;
        const scaleY = cat.mood === 'happy' ? 0.94 : 1;
        const tilt = cat.mood === 'bonk' ? Math.sin(cat.time * 32) * 0.16 : 0;

        cCtx.save();
        cCtx.translate(0, hopY + 12);
        cCtx.rotate(tilt);
        cCtx.scale(scaleX, scaleY);
        cCtx.drawImage(catSprite, -spriteW / 2, -spriteH, spriteW, spriteH);

        // Festive Santa hat accent in Holiday mode
        if (th.vibe === 'holiday') {
          cCtx.fillStyle = '#e54b5e';
          cCtx.beginPath();
          cCtx.moveTo(-14, -spriteH + 6);
          cCtx.quadraticCurveTo(2, -spriteH - 18, 18, -spriteH);
          cCtx.lineTo(12, -spriteH + 7);
          cCtx.closePath();
          cCtx.fill();
          drawRoundedRect(cCtx, -16, -spriteH + 4, 30, 6.5, 3.5);
          cCtx.fillStyle = '#ffffff';
          cCtx.fill();
          cCtx.beginPath();
          cCtx.arc(19, -spriteH - 1, 4.5, 0, Math.PI * 2);
          cCtx.fill();
        }
        cCtx.restore();
        cCtx.restore();
        return;
      }

      // Swaying cute tail behind body (vector fallback)
      const tailWag = Math.sin(cat.time * 6) * 8;
      cCtx.strokeStyle = '#f3a361';
      cCtx.lineWidth = 6;
      cCtx.lineCap = 'round';
      cCtx.beginPath();
      cCtx.moveTo(22, -2);
      cCtx.quadraticCurveTo(36, -12 + tailWag, 32, -26 + tailWag * 0.5);
      cCtx.stroke();

      // Ears
      cCtx.fillStyle = '#f7a663';
      cCtx.strokeStyle = '#d17836';
      cCtx.lineWidth = 1.8;
      // Left ear
      cCtx.beginPath();
      cCtx.moveTo(-22, -24);
      cCtx.lineTo(-25, -42);
      cCtx.lineTo(-9, -31);
      cCtx.closePath();
      cCtx.fill();
      cCtx.stroke();
      // Right ear
      cCtx.beginPath();
      cCtx.moveTo(22, -24);
      cCtx.lineTo(25, -42);
      cCtx.lineTo(9, -31);
      cCtx.closePath();
      cCtx.fill();
      cCtx.stroke();

      // Inner pink ears
      cCtx.fillStyle = '#ffd1dc';
      cCtx.beginPath();
      cCtx.moveTo(-20, -26);
      cCtx.lineTo(-22, -37);
      cCtx.lineTo(-12, -30);
      cCtx.closePath();
      cCtx.fill();
      cCtx.beginPath();
      cCtx.moveTo(20, -26);
      cCtx.lineTo(22, -37);
      cCtx.lineTo(12, -30);
      cCtx.closePath();
      cCtx.fill();

      // Round tabby body & head
      cCtx.fillStyle = '#f7a663';
      cCtx.strokeStyle = '#d17836';
      cCtx.lineWidth = 1.8;
      cCtx.beginPath();
      cCtx.ellipse(0, -14, 26, 22, 0, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.stroke();

      // Tabby forehead stripes
      cCtx.strokeStyle = '#d17836';
      cCtx.lineWidth = 2;
      cCtx.beginPath();
      cCtx.moveTo(-4, -33);
      cCtx.lineTo(-4, -27);
      cCtx.moveTo(0, -34);
      cCtx.lineTo(0, -26);
      cCtx.moveTo(4, -33);
      cCtx.lineTo(4, -27);
      cCtx.stroke();

      // Seasonal Holiday Flair: Cute Tiny Santa Hat!
      if (th.vibe === 'holiday') {
        cCtx.save();
        cCtx.fillStyle = '#e54b5e';
        cCtx.beginPath();
        cCtx.moveTo(-16, -32);
        cCtx.quadraticCurveTo(2, -56, 20, -38);
        cCtx.lineTo(14, -31);
        cCtx.closePath();
        cCtx.fill();
        // White fluffy brim
        drawRoundedRect(cCtx, -18, -35, 34, 7, 4);
        cCtx.fillStyle = '#ffffff';
        cCtx.fill();
        // Pom-pom
        cCtx.beginPath();
        cCtx.arc(21, -39, 5, 0, Math.PI * 2);
        cCtx.fill();
        cCtx.restore();
      }

      // Expressive Kitty Eyes
      cCtx.strokeStyle = '#3b241d';
      cCtx.fillStyle = '#3b241d';
      cCtx.lineWidth = 2;
      if (cat.mood === 'happy') {
        // Happy ^ ^ arches
        cCtx.beginPath();
        cCtx.arc(-9, -17, 4, Math.PI * 1.1, Math.PI * 1.9);
        cCtx.stroke();
        cCtx.beginPath();
        cCtx.arc(9, -17, 4, Math.PI * 1.1, Math.PI * 1.9);
        cCtx.stroke();
      } else if (cat.mood === 'bonk') {
        // Dizzy > < bonk eyes
        cCtx.beginPath();
        cCtx.moveTo(-12, -20);
        cCtx.lineTo(-7, -17);
        cCtx.lineTo(-12, -14);
        cCtx.moveTo(12, -20);
        cCtx.lineTo(7, -17);
        cCtx.lineTo(12, -14);
        cCtx.stroke();
      } else {
        cCtx.beginPath();
        cCtx.arc(-9, -18, 3.1, 0, Math.PI * 2);
        cCtx.arc(9, -18, 3.1, 0, Math.PI * 2);
        cCtx.fill();
        cCtx.fillStyle = '#ffffff';
        cCtx.beginPath();
        cCtx.arc(-10, -19, 1.1, 0, Math.PI * 2);
        cCtx.arc(8, -19, 1.1, 0, Math.PI * 2);
        cCtx.fill();
      }

      // Blush & cute nose/mouth
      cCtx.fillStyle = 'rgba(255, 105, 140, 0.45)';
      cCtx.beginPath();
      cCtx.ellipse(-15, -13, 4, 2.2, 0, 0, Math.PI * 2);
      cCtx.ellipse(15, -13, 4, 2.2, 0, 0, Math.PI * 2);
      cCtx.fill();

      cCtx.fillStyle = '#ff7d99';
      cCtx.beginPath();
      cCtx.moveTo(-2.5, -15);
      cCtx.lineTo(2.5, -15);
      cCtx.lineTo(0, -12.5);
      cCtx.closePath();
      cCtx.fill();

      // Cute Catch Bowl held in front by little paws!
      drawRoundedRect(cCtx, -36, -11, 72, 16, 8);
      cCtx.fillStyle = th.accent;
      cCtx.strokeStyle = '#ffffff';
      cCtx.lineWidth = 2;
      cCtx.fill();
      cCtx.stroke();
      // Bowl highlight & paws
      cCtx.fillStyle = '#fff5ea';
      cCtx.beginPath();
      cCtx.ellipse(-28, -5, 6, 4.5, 0, 0, Math.PI * 2);
      cCtx.ellipse(28, -5, 6, 4.5, 0, 0, Math.PI * 2);
      cCtx.fill();

      cCtx.restore();
    }

    function drawCatcher() {
      const th = getArcadeTheme();
      const bg = cCtx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, th.skyTop);
      bg.addColorStop(1, th.skyBot);
      cCtx.fillStyle = bg;
      cCtx.fillRect(0, 0, CW, CH);

      // Subtle cozy backdrop sparkles / snowflakes in holiday
      cCtx.save();
      cCtx.fillStyle = th.vibe === 'holiday'
        ? 'rgba(255, 255, 255, 0.55)'
        : th.dark
          ? 'rgba(255, 240, 210, 0.35)'
          : 'rgba(255, 140, 175, 0.16)';
      for (let i = 0; i < 16; i++) {
        const sx = (i * 67 + 19) % CW;
        const sy = (i * 53 + (th.vibe === 'holiday' ? cat.time * 22 : 0)) % (FLOOR_Y - 12);
        cCtx.beginPath();
        cCtx.arc(sx, sy, i % 3 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();

      // Floor terrace
      cCtx.fillStyle = th.ground;
      cCtx.fillRect(0, FLOOR_Y, CW, CH - FLOOR_Y);
      cCtx.fillStyle = th.groundTrim;
      cCtx.fillRect(0, FLOOR_Y, CW, 3.5);

      // Falling items
      cat.items.forEach(drawFallingItem);

      // Illustrated Street Cat holding bowl
      drawStreetCat(th);

      // Particles (hearts & sparkles)
      cat.particles.forEach((pt) => {
        cCtx.save();
        cCtx.globalAlpha = Math.max(0, pt.life / 0.65);
        if (pt.heart) {
          cCtx.font = '13px sans-serif';
          cCtx.textAlign = 'center';
          cCtx.fillText('💕', pt.x, pt.y);
        } else {
          cCtx.fillStyle = pt.color;
          cCtx.beginPath();
          cCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          cCtx.fill();
        }
        cCtx.restore();
      });

      // Score popups
      cat.popups.forEach((pop) => {
        cCtx.save();
        cCtx.globalAlpha = Math.max(0, pop.life);
        cCtx.font = '700 14px "Fredoka", sans-serif';
        cCtx.textAlign = 'center';
        cCtx.fillStyle = pop.color;
        cCtx.fillText(pop.text, pop.x, pop.y);
        cCtx.restore();
      });

      // Combo banner on canvas when >= x2
      const mult = getComboMult(cat.streak);
      if (cat.phase === 'playing' && mult >= 2) {
        cCtx.save();
        cCtx.font = '700 15px "Fredoka", sans-serif';
        cCtx.textAlign = 'center';
        cCtx.fillStyle = th.accent;
        cCtx.fillText(`✨ Purr Combo x${mult} (${cat.streak} streak!)`, CW / 2, 26);
        cCtx.restore();
      }
    }

    function moveCatToClientX(clientX) {
      const { x } = getCanvasCoords(catcherCanvas, clientX, 0);
      cat.x = Math.max(40, Math.min(CW - 40, x));
      if (cat.phase === 'ready') drawCatcher();
    }

    catcherCanvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) {
        moveCatToClientX(e.clientX);
      }
    });
    catcherCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      moveCatToClientX(e.clientX);
      if (cat.phase !== 'playing') startCatcher();
    });
    catcherCanvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) {
        e.preventDefault();
        moveCatToClientX(e.touches[0].clientX);
      }
    }, { passive: false });

    cOverlayBtn.addEventListener('click', () => {
      cOverlayBtn.blur();
      startCatcher();
    });
    cStartBtn.addEventListener('click', () => {
      cStartBtn.blur();
      if (cat.phase === 'playing') pauseCatcher(false);
      else startCatcher();
    });
    cRestartBtn.addEventListener('click', () => {
      cRestartBtn.blur();
      resetCatcher(false);
      startCatcher();
    });

    if (arcade()) {
      arcade().registerGame('catcher', {
        pause: (silent) => pauseCatcher(silent),
        draw: () => drawCatcher(),
        onKeyDown: (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') cat.keys.left = true;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') cat.keys.right = true;
          else if (e.code === 'Space' && !e.repeat) {
            if (cat.phase === 'playing') pauseCatcher(false);
            else startCatcher();
          }
        },
        onKeyUp: (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') cat.keys.left = false;
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') cat.keys.right = false;
        },
      });
    }

    resetCatcher(true);
  }
})();

/* ============================================================
   Mochi Pomo — Whimsical Mystery Easter Eggs & Mystery Codex
   Lightweight, non-intrusive, mute-respecting, localStorage-persisted
   ============================================================ */

(() => {
  const STORAGE_KEY = 'mochi_pomo_easter_eggs';

  const CODEX_ENTRIES = [
    {
      id: 'sneaky_cat',
      icon: '🐱',
      title: 'Sneaky Street Cat',
      riddle: '??? Watch the bottom-right corner edge—a shy whiskered neighbor sometimes peeks up for snacks.',
      foundDesc: 'Fed a sneaky peeking alley cat a tiny tuna treat!',
    },
    {
      id: 'shooting_comet',
      icon: '☄️',
      title: 'Rare Shooting Comet',
      riddle: '??? Keep an eye on the top sky; catch a fleeting streak of starlight before it vanishes.',
      foundDesc: 'Caught a rare shooting comet and claimed a Cosmic Wish buff!',
    },
    {
      id: 'mastermind_mochi',
      icon: '🧠',
      title: '7-Poke Mastermind Mochi',
      riddle: '??? What happens if you poke your cute Mochi buddy seven times really fast?',
      foundDesc: 'Unleashed Mochi’s 4-second theatrical math-genius mastermind aura!',
    },
    {
      id: 'purple_speedster',
      icon: '🏎️',
      title: 'Neon Purple Speedster',
      riddle: '??? Something glowing neon-violet occasionally zooms along the very bottom track edge.',
      foundDesc: 'Clocked a cheeky Fastest Lap by clicking the Neon Purple Speedster!',
    },
    {
      id: 'mochi_rain',
      icon: '👑',
      title: 'Secret Keyword Rain',
      riddle: '??? Whisper the magic five-letter pastry name on your keyboard (or tap the 🍓 badge 5 times).',
      foundDesc: 'Summoned pastel mochi confetti rain & unlocked the Golden Mystery Crown!',
    },
  ];

  const COSMIC_WISHES = [
    '🌠 Cosmic Wish Buff: +100% cozy clarity & zero writer’s block!',
    '🌠 Cosmic Wish Buff: Next 25-minute sprint blessed with effortless flow!',
    '🌠 Cosmic Wish Buff: Starlight shields your brain from doomscrolling!',
    '🌠 Cosmic Wish Buff: May your iced coffee stay cold and your code compile cleanly!',
  ];

  const MASTERMIND_QUOTES = [
    'Behold! By π and ∞, my cozy theorem proves YOU are unstoppable! Q.E.D. ✨',
    'Foolish procrastination! My 400-IQ mochi calculations already predicted your A+! 🧠',
    'Aha! ∑(tiny sprints) → infinite greatness! Even Newton is applauding! 🍓',
    'Step aside, mortals—Mastermind Mochi is calculating the optimal nap-to-focus ratio! 😈',
  ];

  const bridge = () => window.MochiBridge || {};
  const playPop = (freq) => bridge().playPop && bridge().playPop(freq);
  const playChime = () => bridge().playChime && bridge().playChime();
  const celebrate = (n) => bridge().celebrate && bridge().celebrate(n);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);

  // DOM References
  const mascotStage = document.getElementById('mascotStage');
  const mascotSvg = document.querySelector('.mascot-svg');
  const mascotSpriteImg = document.getElementById('mascotSpriteImg');
  const crownStyleChip = document.getElementById('crownStyleChip');

  const eeSneakyCat = document.getElementById('eeSneakyCat');
  const eeComet = document.getElementById('eeComet');
  const eeSpeedster = document.getElementById('eeSpeedster');

  const mysteryCodexCount = document.getElementById('mysteryCodexCount');
  const mysteryCodexGrid = document.getElementById('mysteryCodexGrid');
  const easterEggsToggle = document.getElementById('easterEggsToggle');
  const testSpawnEggBtn = document.getElementById('testSpawnEggBtn');

  // ============================================================
  // State & Persistence
  // ============================================================
  function loadState() {
    try {
      const store = window.MochiStorage;
      const raw = JSON.parse((store ? store.get(STORAGE_KEY) : localStorage.getItem(STORAGE_KEY)) || '{}');
      return {
        enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : true,
        discoveries: raw.discoveries && typeof raw.discoveries === 'object' ? raw.discoveries : {},
        crownUnlocked: Boolean(raw.crownUnlocked),
      };
    } catch {
      return { enabled: true, discoveries: {}, crownUnlocked: false };
    }
  }

  let state = loadState();

  function saveState() {
    if (window.MochiStorage) {
      window.MochiStorage.set(STORAGE_KEY, JSON.stringify(state));
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore restricted storage
      }
    }
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }

  function discoverEgg(id) {
    const isNew = !state.discoveries[id];
    if (isNew) {
      state.discoveries[id] = { at: new Date().toISOString() };
      saveState();
      renderCodex();
    }
    return isNew;
  }

  function syncCrownUnlockUI() {
    if (crownStyleChip) {
      crownStyleChip.hidden = !state.crownUnlocked;
    }
    if (state.crownUnlocked && bridge().unlockMysteryCrown) {
      bridge().unlockMysteryCrown(false);
    }
  }

  function syncSettingsUI() {
    if (easterEggsToggle) {
      easterEggsToggle.checked = state.enabled;
    }
  }

  // ============================================================
  // Mystery Codex Renderer (High Scores Tab)
  // ============================================================
  function renderCodex() {
    if (!mysteryCodexGrid || !mysteryCodexCount) return;
    const foundCount = CODEX_ENTRIES.filter((e) => Boolean(state.discoveries[e.id])).length;
    mysteryCodexCount.textContent = `${foundCount} / ${CODEX_ENTRIES.length}`;

    mysteryCodexGrid.innerHTML = '';
    CODEX_ENTRIES.forEach((entry) => {
      const record = state.discoveries[entry.id];
      const unlocked = Boolean(record);

      const card = document.createElement('article');
      card.className = `codex-item ${unlocked ? 'unlocked' : 'locked'}`;
      card.dataset.eggId = entry.id;

      const top = document.createElement('div');
      top.className = 'codex-item-top';

      const icon = document.createElement('div');
      icon.className = 'codex-icon';
      icon.textContent = unlocked ? entry.icon : '❓';

      const title = document.createElement('h4');
      title.className = 'codex-title';
      title.textContent = unlocked ? entry.title : '??? Mystery Secret';

      top.append(icon, title);

      const desc = document.createElement('p');
      desc.className = 'codex-desc';
      desc.textContent = unlocked ? entry.foundDesc : entry.riddle;

      const foot = document.createElement('span');
      foot.className = 'codex-time';
      foot.textContent = unlocked
        ? `✨ Found ${formatTime(record.at)}`
        : '🔒 Undiscovered';

      card.append(top, desc, foot);
      mysteryCodexGrid.appendChild(card);
    });
  }

  // ============================================================
  // Soft Custom Web Audio Chime (Respects Global Mute!)
  // ============================================================
  let eeAudioCtx = null;
  function playEggSparkle(notes = [784, 987.77, 1318.5]) {
    if (bridge().isSoundEnabled && !bridge().isSoundEnabled()) return;
    try {
      if (!eeAudioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) eeAudioCtx = new Ctor();
      }
      if (!eeAudioCtx) return;
      if (eeAudioCtx.state === 'suspended') eeAudioCtx.resume().catch(() => {});
      const now = eeAudioCtx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = eeAudioCtx.createOscillator();
        const gain = eeAudioCtx.createGain();
        const t = now + idx * 0.085;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(eeAudioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } catch {
      // ignore audio errors
    }
  }

  // ============================================================
  // Ambient Edge Spawns (1: Sneaky Cat, 2: Comet, 4: Speedster)
  // ============================================================
  let catHideTimer = null;
  let cometHideTimer = null;
  let speedsterHideTimer = null;
  let ambientLoopTimer = null;
  let testSpawnCycleIdx = 0;

  function clearActiveAmbientSpawns() {
    clearTimeout(catHideTimer);
    clearTimeout(cometHideTimer);
    clearTimeout(speedsterHideTimer);

    if (eeSneakyCat) {
      eeSneakyCat.hidden = true;
      eeSneakyCat.classList.remove('fed', 'leaving');
    }
    if (eeComet) eeComet.hidden = true;
    if (eeSpeedster) eeSpeedster.hidden = true;
  }

  function isZenActive() {
    return document.documentElement.getAttribute('data-zen') === 'true';
  }

  function spawnSneakyCat() {
    if (!state.enabled || isZenActive() || !eeSneakyCat) return;
    clearTimeout(catHideTimer);
    eeSneakyCat.classList.remove('fed', 'leaving');
    eeSneakyCat.hidden = false;
    // Restart peek animation cleanly
    eeSneakyCat.style.animation = 'none';
    void eeSneakyCat.offsetWidth;
    eeSneakyCat.style.animation = '';

    catHideTimer = setTimeout(() => {
      if (eeSneakyCat.hidden) return;
      eeSneakyCat.classList.add('leaving');
      setTimeout(() => {
        eeSneakyCat.hidden = true;
        eeSneakyCat.classList.remove('leaving', 'fed');
      }, 450);
    }, 11500);
  }

  function spawnShootingComet() {
    if (!state.enabled || isZenActive() || !eeComet) return;
    clearTimeout(cometHideTimer);
    eeComet.hidden = false;
    eeComet.style.animation = 'none';
    void eeComet.offsetWidth;
    eeComet.style.animation = '';

    cometHideTimer = setTimeout(() => {
      eeComet.hidden = true;
    }, 7600);
  }

  function spawnPurpleSpeedster() {
    if (!state.enabled || isZenActive() || !eeSpeedster) return;
    clearTimeout(speedsterHideTimer);
    eeSpeedster.hidden = false;
    eeSpeedster.style.animation = 'none';
    void eeSpeedster.offsetWidth;
    eeSpeedster.style.animation = '';

    speedsterHideTimer = setTimeout(() => {
      eeSpeedster.hidden = true;
    }, 6300);
  }

  function scheduleNextAmbientSpawn(initial = false) {
    clearTimeout(ambientLoopTimer);
    if (!state.enabled) return;
    // Gentle grace delay (~45s initial, 75–150s periodic) so it feels magical & never spammy
    const delayMs = initial ? 45000 : 75000 + Math.floor(Math.random() * 75000);
    ambientLoopTimer = setTimeout(() => {
      if (!state.enabled) return;
      const roll = Math.random();
      if (roll < 0.44) spawnSneakyCat();
      else if (roll < 0.76) spawnShootingComet();
      else spawnPurpleSpeedster();
      scheduleNextAmbientSpawn(false);
    }, delayMs);
  }

  // Click Handler 1: Sneaky Street Cat
  if (eeSneakyCat) {
    eeSneakyCat.addEventListener('click', () => {
      if (eeSneakyCat.classList.contains('fed')) return;
      clearTimeout(catHideTimer);
      eeSneakyCat.classList.add('fed');
      playEggSparkle([659.25, 880, 1174.66]);
      const isNew = discoverEgg('sneaky_cat');
      showToast(
        isNew
          ? '🐱🐟 Mystery Found: Fed the Sneaky Street Cat! 💕'
          : '🐱🐟 Purrrr~ The sneaky alley cat loved that tuna! 💕'
      );
      catHideTimer = setTimeout(() => {
        eeSneakyCat.classList.add('leaving');
        setTimeout(() => {
          eeSneakyCat.hidden = true;
          eeSneakyCat.classList.remove('leaving', 'fed');
        }, 450);
      }, 1500);
    });
  }

  // Click Handler 2: Rare Shooting Comet
  if (eeComet) {
    eeComet.addEventListener('click', () => {
      clearTimeout(cometHideTimer);
      eeComet.hidden = true;
      playEggSparkle([1046.5, 1318.5, 1567.98, 2093]);
      celebrate(28);
      discoverEgg('shooting_comet');
      const wish = COSMIC_WISHES[Math.floor(Math.random() * COSMIC_WISHES.length)];
      showToast(wish);
    });
  }

  // Click Handler 4: Neon Purple Speedster
  if (eeSpeedster) {
    eeSpeedster.addEventListener('click', () => {
      clearTimeout(speedsterHideTimer);
      eeSpeedster.hidden = true;
      playEggSparkle([523.25, 783.99, 1046.5, 1567.98]);
      celebrate(32);
      const isNew = discoverEgg('purple_speedster');
      showToast(
        isNew
          ? '🏎️💜 Fastest Lap! Mystery Speedster discovered!'
          : '🏎️💜 Fastest Lap! Purple Sector turbo energy!'
      );
    });
  }

  // ============================================================
  // 3. 7-Poke Mastermind Mochi (Click Secret)
  // ============================================================
  let pokeTimestamps = [];
  let mastermindTimer = null;
  let mastermindQuoteIdx = 0;

  function handleMascotPoke() {
    if (!state.enabled || isZenActive()) return;

    // Cute squishy poke reaction
    mascotStage.classList.remove('poke-squish');
    void mascotStage.offsetWidth;
    mascotStage.classList.add('poke-squish');
    playPop(620 + pokeTimestamps.length * 45);

    const now = Date.now();
    pokeTimestamps = pokeTimestamps.filter((ts) => now - ts <= 3000);
    pokeTimestamps.push(now);

    if (pokeTimestamps.length >= 7) {
      pokeTimestamps = [];
      triggerMastermindMochi();
    }
  }

  if (mascotStage) {
    if (mascotSvg) mascotSvg.addEventListener('click', handleMascotPoke);
    if (mascotSpriteImg) mascotSpriteImg.addEventListener('click', handleMascotPoke);
  }

  function triggerMastermindMochi() {
    clearTimeout(mastermindTimer);
    mascotStage.classList.add('mastermind-active');
    const quote = MASTERMIND_QUOTES[mastermindQuoteIdx % MASTERMIND_QUOTES.length];
    mastermindQuoteIdx += 1;

    if (bridge().setMascotBubble) bridge().setMascotBubble(quote);
    playEggSparkle([440, 554.37, 659.25, 880]);
    celebrate(34);

    const isNew = discoverEgg('mastermind_mochi');
    showToast(
      isNew
        ? '🧠✨ Mystery Found: 7-Poke Mastermind Mochi awakened!'
        : '🧠✨ Mastermind Mochi dramatic calculation mode!'
    );

    mastermindTimer = setTimeout(() => {
      mascotStage.classList.remove('mastermind-active');
    }, 4000);
  }

  // ============================================================
  // 5. Secret Keyword Rain ("mochi" Outside Inputs!)
  // ============================================================
  let keywordBuffer = '';
  let mochiRainInterval = null;

  function isTypingInEditable(target) {
    if (!target) return false;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    if (target.closest && target.closest('[contenteditable="true"]')) return true;
    return false;
  }

  window.addEventListener('keydown', (e) => {
    if (!state.enabled || isZenActive()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingInEditable(e.target) || isTypingInEditable(document.activeElement)) return;
    if (bridge().isAnyModalOpen && bridge().isAnyModalOpen()) return;

    if (e.key && e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
      keywordBuffer = (keywordBuffer + e.key.toLowerCase()).slice(-8);
      if (keywordBuffer.endsWith('mochi')) {
        keywordBuffer = '';
        triggerSecretMochiRain();
      }
    }
  });

  // Mobile/iPad-friendly fallback: tap the 🍓 brand badge 5 times within 3 seconds
  const brandBadgeEl = document.querySelector('.brand-badge');
  let badgeTapTimestamps = [];
  if (brandBadgeEl) {
    brandBadgeEl.style.cursor = 'pointer';
    brandBadgeEl.style.userSelect = 'none';
    brandBadgeEl.addEventListener('click', () => {
      if (!state.enabled || isZenActive()) return;
      if (bridge().isAnyModalOpen && bridge().isAnyModalOpen()) return;
      const now = Date.now();
      badgeTapTimestamps.push(now);
      badgeTapTimestamps = badgeTapTimestamps.filter((t) => now - t <= 3000);
      if (badgeTapTimestamps.length >= 5) {
        badgeTapTimestamps = [];
        triggerSecretMochiRain();
      }
    });
  }

  function triggerSecretMochiRain() {
    const firstCrownUnlock = !state.crownUnlocked;
    state.crownUnlocked = true;
    saveState();

    discoverEgg('mochi_rain');
    syncCrownUnlockUI();
    if (bridge().unlockMysteryCrown) {
      bridge().unlockMysteryCrown(firstCrownUnlock);
    }

    playChime();
    celebrate(55);
    clearInterval(mochiRainInterval);
    let pulses = 0;
    mochiRainInterval = setInterval(() => {
      pulses += 1;
      celebrate(35);
      if (pulses >= 3) {
        clearInterval(mochiRainInterval);
        mochiRainInterval = null;
      }
    }, 750);

    showToast(
      firstCrownUnlock
        ? '👑🍡 Secret "mochi" rain! Unlocked Golden Mystery Crown in Style Wardrobe!'
        : '🍡✨ Pastel Mochi Rain! All hail the Golden Mystery Crown! 👑'
    );
  }

  // ============================================================
  // Settings Toggle & Subtle Dev Test Spawn Trigger
  // ============================================================
  if (easterEggsToggle) {
    easterEggsToggle.addEventListener('change', () => {
      state.enabled = easterEggsToggle.checked;
      saveState();
      if (!state.enabled) {
        clearTimeout(ambientLoopTimer);
        clearActiveAmbientSpawns();
        mascotStage && mascotStage.classList.remove('mastermind-active');
        showToast('✨ Whimsical Easter Eggs turned off');
      } else {
        scheduleNextAmbientSpawn(false);
        showToast('✨ Whimsical Easter Eggs turned on!');
      }
      playPop(state.enabled ? 760 : 480);
    });
  }

  if (testSpawnEggBtn) {
    testSpawnEggBtn.addEventListener('click', () => {
      if (!state.enabled) {
        state.enabled = true;
        saveState();
        syncSettingsUI();
      }
      if (bridge().closeSettingsIfOpen) bridge().closeSettingsIfOpen();
      const spawners = [spawnSneakyCat, spawnShootingComet, spawnPurpleSpeedster];
      const spawnFn = spawners[testSpawnCycleIdx % spawners.length];
      testSpawnCycleIdx += 1;
      spawnFn();
      playPop(740);
    });
  }

  // Expose safe API for app.js & games.js
  window.MochiEasterEggs = {
    renderCodex,
    clearActiveSpawns: clearActiveAmbientSpawns,
    spawnTest: (which) => {
      if (!state.enabled) return;
      if (which === 'cat') spawnSneakyCat();
      else if (which === 'comet') spawnShootingComet();
      else if (which === 'speedster') spawnPurpleSpeedster();
    },
    reloadAll: () => {
      state = loadState();
      syncSettingsUI();
      syncCrownUnlockUI();
      renderCodex();
      if (!state.enabled) clearActiveAmbientSpawns();
      else scheduleNextAmbientSpawn(false);
    },
  };

  // ============================================================
  // Initialize
  // ============================================================
  syncSettingsUI();
  syncCrownUnlockUI();
  renderCodex();
  scheduleNextAmbientSpawn(true);
})();

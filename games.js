/* ============================================================
   Mochi Pomo — Cozy Break Mini-Games & High Scores Module
   1. Mochi Snake (HTML5 Canvas)
   2. Mochi 2048 (Pastel Pastry Merge Puzzle)
   3. Mochi Memory Match (3D Flip Card Challenge)
   + Permanent High Scores & History Log (localStorage)
   ============================================================ */

(() => {
  const SCORES_KEY = 'mochi_pomo_high_scores';

  const GAME_META = {
    snake: { name: 'Mochi Snake', emoji: '🐍', unit: 'pts' },
    2048: { name: 'Mochi 2048', emoji: '🍡', unit: 'pts' },
    memory: { name: 'Memory Match', emoji: '🃏', unit: 'pts' },
    flappy: { name: 'Flappy Mochi', emoji: '🐦', unit: 'pts' },
    breaker: { name: 'Brick Breaker', emoji: '🧱', unit: 'pts' },
    catcher: { name: 'Cat Catcher', emoji: '🐱', unit: 'pts' },
  };

  const PASTRY_TILES = {
    2: '🍓',
    4: '🍡',
    8: '🧁',
    16: '🍩',
    32: '🍰',
    64: '🍮',
    128: '🧋',
    256: '🥐',
    512: '🎂',
    1024: '🌙',
    2048: '👑',
  };

  const MEMORY_SYMBOLS = ['🍓', '🧊', '🐱', '🎀', '🌙', '🍡', '🪐', '🎧'];

  // Safe accessors to main app bridge (sound, confetti, toast, modals)
  const bridge = () => window.MochiBridge || {};
  const playPop = (freq) => bridge().playPop && bridge().playPop(freq);
  const playChime = () => bridge().playChime && bridge().playChime();
  const celebrate = (n) => bridge().celebrate && bridge().celebrate(n);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);

  // ============================================================
  // Top Navigation & View State
  // ============================================================
  const navTabs = Array.from(document.querySelectorAll('.main-nav-tab'));
  const viewFocus = document.getElementById('viewFocus');
  const viewPlanner = document.getElementById('viewPlanner');
  const viewGames = document.getElementById('viewGames');
  const viewScores = document.getElementById('viewScores');
  const navMiniTimerPill = document.getElementById('navMiniTimerPill');
  const navMiniReturnBtn = document.getElementById('navMiniReturnBtn');

  const gamePickBtns = Array.from(document.querySelectorAll('.game-pick-btn'));
  const gamePaneSnake = document.getElementById('gamePaneSnake');
  const gamePane2048 = document.getElementById('gamePane2048');
  const gamePaneMemory = document.getElementById('gamePaneMemory');
  const gamePaneFlappy = document.getElementById('gamePaneFlappy');
  const gamePaneBreaker = document.getElementById('gamePaneBreaker');
  const gamePaneCatcher = document.getElementById('gamePaneCatcher');

  const extraGames = {};

  let activeView = 'focus';
  let activeGame = 'snake';
  let historyFilter = 'all';

  function pauseAllActiveGames(silent = true) {
    if (snakeState.running && !snakeState.paused) {
      pauseSnake(silent);
    }
    Object.values(extraGames).forEach((g) => {
      if (g && typeof g.pause === 'function') {
        g.pause(silent);
      }
    });
  }

  function redrawActiveCanvas() {
    if (activeGame === 'snake') {
      drawSnake();
    } else if (extraGames[activeGame] && typeof extraGames[activeGame].draw === 'function') {
      extraGames[activeGame].draw();
    }
  }

  function switchView(viewName, playClick = true) {
    if (!['focus', 'planner', 'games', 'scores'].includes(viewName)) return;
    activeView = viewName;

    navTabs.forEach((btn) => {
      const selected = btn.dataset.view === activeView;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });

    viewFocus.hidden = activeView !== 'focus';
    if (viewPlanner) viewPlanner.hidden = activeView !== 'planner';
    viewGames.hidden = activeView !== 'games';
    viewScores.hidden = activeView !== 'scores';

    // Show compact live mini-timer pill whenever outside Focus tab!
    navMiniTimerPill.hidden = activeView === 'focus';

    // Pause all active game loops / timers whenever leaving Mini-Games tab
    if (activeView !== 'games') {
      pauseAllActiveGames(true);
    }

    if (activeView === 'scores') {
      renderHighScoresView();
      if (bridge().renderHeatmap) bridge().renderHeatmap();
      if (window.MochiEasterEggs) window.MochiEasterEggs.renderCodex();
    } else if (activeView === 'planner' && window.MochiPlanner) {
      window.MochiPlanner.onShow();
    } else if (activeView === 'games') {
      redrawActiveCanvas();
    }

    if (playClick) playPop(680);
  }

  function switchGame(gameId, playClick = true) {
    if (!['snake', '2048', 'memory', 'flappy', 'breaker', 'catcher'].includes(gameId)) return;
    if (gameId !== activeGame) {
      pauseAllActiveGames(true);
    }
    activeGame = gameId;

    gamePickBtns.forEach((btn) => {
      const selected = btn.dataset.game === activeGame;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-selected', String(selected));
    });

    gamePaneSnake.hidden = activeGame !== 'snake';
    gamePane2048.hidden = activeGame !== '2048';
    gamePaneMemory.hidden = activeGame !== 'memory';
    if (gamePaneFlappy) gamePaneFlappy.hidden = activeGame !== 'flappy';
    if (gamePaneBreaker) gamePaneBreaker.hidden = activeGame !== 'breaker';
    if (gamePaneCatcher) gamePaneCatcher.hidden = activeGame !== 'catcher';

    redrawActiveCanvas();
    if (playClick) playPop(640);
  }

  navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view, true));
  });

  if (navMiniReturnBtn) {
    navMiniReturnBtn.addEventListener('click', () => switchView('focus', true));
  }

  gamePickBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchGame(btn.dataset.game, true));
  });

  // ============================================================
  // Permanent High Scores & Score History (localStorage)
  // ============================================================
  const pbSnakeScore = document.getElementById('pbSnakeScore');
  const pbSnakeMeta = document.getElementById('pbSnakeMeta');
  const pb2048Score = document.getElementById('pb2048Score');
  const pb2048Meta = document.getElementById('pb2048Meta');
  const pbMemoryScore = document.getElementById('pbMemoryScore');
  const pbMemoryMeta = document.getElementById('pbMemoryMeta');
  const pbFlappyScore = document.getElementById('pbFlappyScore');
  const pbFlappyMeta = document.getElementById('pbFlappyMeta');
  const pbBreakerScore = document.getElementById('pbBreakerScore');
  const pbBreakerMeta = document.getElementById('pbBreakerMeta');
  const pbCatcherScore = document.getElementById('pbCatcherScore');
  const pbCatcherMeta = document.getElementById('pbCatcherMeta');

  const historyFilterBtns = Array.from(document.querySelectorAll('#historyFilterPills .filter-pill'));
  const scoreHistoryList = document.getElementById('scoreHistoryList');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const confirmClearWrap = document.getElementById('confirmClearWrap');
  const confirmClearYes = document.getElementById('confirmClearYes');
  const confirmClearNo = document.getElementById('confirmClearNo');

  function defaultScoresData() {
    return {
      bests: {
        snake: null, // { score, detail, at }
        2048: null,  // { score, maxTile, detail, at }
        memory: null, // { score, moves, seconds, detail, at }
        flappy: null, // { score, detail, at }
        breaker: null, // { score, detail, at }
        catcher: null, // { score, detail, at }
      },
      history: [], // [{ id, game, score, detail, isNewBest, at }]
    };
  }

  function loadScoresData() {
    try {
      const store = window.MochiStorage;
      const raw = JSON.parse((store ? store.get(SCORES_KEY) : localStorage.getItem(SCORES_KEY)) || 'null');
      if (raw && raw.bests && Array.isArray(raw.history)) {
        return {
          bests: {
            snake: raw.bests.snake || null,
            2048: raw.bests[2048] || null,
            memory: raw.bests.memory || null,
            flappy: raw.bests.flappy || null,
            breaker: raw.bests.breaker || null,
            catcher: raw.bests.catcher || null,
          },
          history: raw.history,
        };
      }
    } catch {
      // ignore
    }
    return defaultScoresData();
  }

  let scoresData = loadScoresData();

  function saveScoresData() {
    if (window.MochiStorage) {
      window.MochiStorage.set(SCORES_KEY, JSON.stringify(scoresData));
    } else {
      try {
        localStorage.setItem(SCORES_KEY, JSON.stringify(scoresData));
      } catch {
        // ignore restricted storage
      }
    }
  }

  function formatTimestamp(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }

  function recordGameScore(game, score, extra = {}) {
    const cleanScore = Math.max(0, Math.round(Number(score) || 0));
    const prevBest = scoresData.bests[game];
    const isNewBest = cleanScore > 0 && (!prevBest || cleanScore > prevBest.score);
    const nowIso = new Date().toISOString();

    const entry = {
      id: `run-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      game,
      score: cleanScore,
      detail: extra.detail || '',
      isNewBest,
      at: nowIso,
    };

    if (isNewBest) {
      scoresData.bests[game] = {
        score: cleanScore,
        detail: extra.detail || '',
        maxTile: extra.maxTile || null,
        moves: extra.moves || null,
        seconds: extra.seconds || null,
        at: nowIso,
      };
    }

    scoresData.history.unshift(entry);
    if (scoresData.history.length > 60) {
      scoresData.history = scoresData.history.slice(0, 60);
    }

    saveScoresData();
    syncBestHudNumbers();
    renderHighScoresView();

    if (isNewBest && cleanScore > 0) {
      playChime();
      celebrate(46);
      showToast(`🏆 NEW BEST in ${GAME_META[game].name}: ${cleanScore} pts!`);
    }

    return isNewBest;
  }

  function syncBestHudNumbers() {
    document.getElementById('snakeBest').textContent = scoresData.bests.snake
      ? String(scoresData.bests.snake.score)
      : '0';
    document.getElementById('g2048Best').textContent = scoresData.bests[2048]
      ? String(scoresData.bests[2048].score)
      : '0';
    document.getElementById('memBest').textContent = scoresData.bests.memory
      ? `${scoresData.bests.memory.score} pts`
      : '—';
    const flappyBestEl = document.getElementById('flappyBest');
    if (flappyBestEl) {
      flappyBestEl.textContent = scoresData.bests.flappy
        ? String(scoresData.bests.flappy.score)
        : '0';
    }
    const breakerBestEl = document.getElementById('breakerBest');
    if (breakerBestEl) {
      breakerBestEl.textContent = scoresData.bests.breaker
        ? String(scoresData.bests.breaker.score)
        : '0';
    }
    const catcherBestEl = document.getElementById('catcherBest');
    if (catcherBestEl) {
      catcherBestEl.textContent = scoresData.bests.catcher
        ? String(scoresData.bests.catcher.score)
        : '0';
    }
  }

  function renderTrophyCard(scoreEl, metaEl, best) {
    if (!scoreEl || !metaEl) return;
    scoreEl.textContent = best ? `${best.score} pts` : '—';
    metaEl.textContent = best
      ? [best.detail, formatTimestamp(best.at)].filter(Boolean).join(' • ')
      : 'No runs recorded yet';
  }

  function renderHighScoresView() {
    renderTrophyCard(pbSnakeScore, pbSnakeMeta, scoresData.bests.snake);
    renderTrophyCard(pb2048Score, pb2048Meta, scoresData.bests[2048]);
    renderTrophyCard(pbMemoryScore, pbMemoryMeta, scoresData.bests.memory);
    renderTrophyCard(pbFlappyScore, pbFlappyMeta, scoresData.bests.flappy);
    renderTrophyCard(pbBreakerScore, pbBreakerMeta, scoresData.bests.breaker);
    renderTrophyCard(pbCatcherScore, pbCatcherMeta, scoresData.bests.catcher);

    const rows = scoresData.history.filter(
      (item) => historyFilter === 'all' || item.game === historyFilter
    );

    scoreHistoryList.innerHTML = '';
    if (rows.length === 0) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent =
        historyFilter === 'all'
          ? 'No break-game runs logged yet — try a round in Mini-Games! 🎮'
          : `No ${GAME_META[historyFilter].name} runs logged yet ✨`;
      scoreHistoryList.appendChild(li);
      return;
    }

    rows.forEach((run) => {
      const meta = GAME_META[run.game] || { name: run.game, emoji: '🎮', unit: 'pts' };
      const li = document.createElement('li');
      li.className = 'history-row';

      const left = document.createElement('div');
      left.className = 'history-row-left';

      const emojiBox = document.createElement('div');
      emojiBox.className = 'history-game-emoji';
      emojiBox.textContent = meta.emoji;

      const info = document.createElement('div');
      const titleRow = document.createElement('div');
      titleRow.className = 'history-game-name';
      titleRow.textContent = meta.name;

      if (run.isNewBest) {
        const badge = document.createElement('span');
        badge.className = 'new-best-badge';
        badge.textContent = '✨ NEW BEST!';
        titleRow.appendChild(badge);
      }

      const sub = document.createElement('div');
      sub.className = 'history-meta';
      sub.textContent = [run.detail, formatTimestamp(run.at)].filter(Boolean).join(' • ');

      info.append(titleRow, sub);
      left.append(emojiBox, info);

      const scoreEl = document.createElement('div');
      scoreEl.className = 'history-row-score';
      scoreEl.textContent = `${run.score} ${meta.unit}`;

      li.append(left, scoreEl);
      scoreHistoryList.appendChild(li);
    });
  }

  historyFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.hfilter;
      historyFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      playPop(620);
      renderHighScoresView();
    });
  });

  clearHistoryBtn.addEventListener('click', () => {
    clearHistoryBtn.hidden = true;
    confirmClearWrap.hidden = false;
    playPop(500);
  });

  confirmClearNo.addEventListener('click', () => {
    confirmClearWrap.hidden = true;
    clearHistoryBtn.hidden = false;
    playPop(580);
  });

  confirmClearYes.addEventListener('click', () => {
    scoresData = defaultScoresData();
    saveScoresData();
    syncBestHudNumbers();
    renderHighScoresView();
    confirmClearWrap.hidden = true;
    clearHistoryBtn.hidden = false;
    playPop(420);
    showToast('🧹 High Scores & history cleared.');
  });

  // ============================================================
  // GAME 1: 🐍 MOCHI SNAKE (HTML5 Canvas)
  // ============================================================
  const snakeCanvas = document.getElementById('snakeCanvas');
  const snakeCtx = snakeCanvas.getContext('2d');
  const snakeScoreEl = document.getElementById('snakeScore');
  const snakeCoffeeHint = document.getElementById('snakeCoffeeHint');
  const snakeStartBtn = document.getElementById('snakeStartBtn');
  const snakeRestartBtn = document.getElementById('snakeRestartBtn');
  const snakeOverlay = document.getElementById('snakeOverlay');
  const snakeOverlayBadge = document.getElementById('snakeOverlayBadge');
  const snakeOverlayTitle = document.getElementById('snakeOverlayTitle');
  const snakeOverlayText = document.getElementById('snakeOverlayText');
  const snakeOverlayBtn = document.getElementById('snakeOverlayBtn');
  const snakePadPause = document.getElementById('snakePadPause');

  const SNAKE_GRID = 18;
  const CELL_PX = snakeCanvas.width / SNAKE_GRID; // 20px

  const snakeState = {
    body: [],
    dir: { x: 1, y: 0 },
    inputQueue: [],
    strawberry: { x: 12, y: 9 },
    coffee: null, // { x, y, ttl }
    score: 0,
    berriesEaten: 0,
    coffeesEaten: 0,
    running: false,
    paused: false,
    gameOver: false,
    loopId: null,
    speedMs: 138,
  };

  function randomFreeSnakeCell() {
    const occupied = new Set(snakeState.body.map((s) => `${s.x},${s.y}`));
    if (snakeState.strawberry) occupied.add(`${snakeState.strawberry.x},${snakeState.strawberry.y}`);
    if (snakeState.coffee) occupied.add(`${snakeState.coffee.x},${snakeState.coffee.y}`);
    const free = [];
    for (let y = 0; y < SNAKE_GRID; y++) {
      for (let x = 0; x < SNAKE_GRID; x++) {
        if (!occupied.has(`${x},${y}`)) free.push({ x, y });
      }
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : { x: 0, y: 0 };
  }

  function resetSnakeData() {
    clearInterval(snakeState.loopId);
    snakeState.loopId = null;
    snakeState.body = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 },
    ];
    snakeState.dir = { x: 1, y: 0 };
    snakeState.inputQueue = [];
    snakeState.score = 0;
    snakeState.berriesEaten = 0;
    snakeState.coffeesEaten = 0;
    snakeState.coffee = null;
    snakeState.strawberry = randomFreeSnakeCell();
    snakeState.running = false;
    snakeState.paused = false;
    snakeState.gameOver = false;
    snakeState.speedMs = 138;
    snakeScoreEl.textContent = '0';
    snakeCoffeeHint.hidden = true;
    snakeStartBtn.textContent = '▶ Play';
    drawSnake();
  }

  function startSnake() {
    if (snakeState.gameOver || snakeState.body.length === 0) {
      resetSnakeData();
    }
    snakeState.running = true;
    snakeState.paused = false;
    snakeOverlay.hidden = true;
    snakeStartBtn.textContent = '❚❚ Pause';
    snakePadPause.textContent = '❚❚';
    playPop(740);

    clearInterval(snakeState.loopId);
    snakeState.loopId = setInterval(stepSnake, snakeState.speedMs);
    drawSnake();
  }

  function pauseSnake(silent = false) {
    if (!snakeState.running || snakeState.gameOver) return;
    snakeState.paused = true;
    clearInterval(snakeState.loopId);
    snakeState.loopId = null;
    snakeStartBtn.textContent = '▶ Resume';
    snakePadPause.textContent = '▶';
    snakeOverlayBadge.hidden = true;
    snakeOverlayTitle.textContent = '🐾 Paused';
    snakeOverlayText.textContent = `Current score: ${snakeState.score} pts`;
    snakeOverlayBtn.textContent = '▶ Resume';
    snakeOverlay.hidden = false;
    if (!silent) playPop(480);
  }

  function queueSnakeDirection(dx, dy) {
    if (!snakeState.running && !snakeState.gameOver) {
      startSnake();
    }
    if (snakeState.paused || snakeState.gameOver) return;
    const last = snakeState.inputQueue.length
      ? snakeState.inputQueue[snakeState.inputQueue.length - 1]
      : snakeState.dir;
    // Prevent 180-degree reversal or duplicate direction
    if ((last.x === -dx && last.y === -dy) || (last.x === dx && last.y === dy)) return;
    if (snakeState.inputQueue.length < 2) {
      snakeState.inputQueue.push({ x: dx, y: dy });
    }
  }

  function stepSnake() {
    if (!snakeState.running || snakeState.paused || snakeState.gameOver) return;

    if (snakeState.inputQueue.length > 0) {
      snakeState.dir = snakeState.inputQueue.shift();
    }

    const head = snakeState.body[0];
    const next = { x: head.x + snakeState.dir.x, y: head.y + snakeState.dir.y };

    // Wall or self collision
    const hitWall = next.x < 0 || next.x >= SNAKE_GRID || next.y < 0 || next.y >= SNAKE_GRID;
    const hitSelf = snakeState.body.some((seg, idx) => idx < snakeState.body.length - 1 && seg.x === next.x && seg.y === next.y);

    if (hitWall || hitSelf) {
      endSnakeGame();
      return;
    }

    snakeState.body.unshift(next);

    let grew = false;
    if (next.x === snakeState.strawberry.x && next.y === snakeState.strawberry.y) {
      snakeState.score += 10;
      snakeState.berriesEaten += 1;
      grew = true;
      playPop(780);
      snakeState.strawberry = randomFreeSnakeCell();

      // Spawn a bonus Iced Black Coffee cup every 4 strawberries!
      if (snakeState.berriesEaten % 4 === 0 && !snakeState.coffee) {
        const spot = randomFreeSnakeCell();
        snakeState.coffee = { x: spot.x, y: spot.y, ttl: 42 };
        snakeCoffeeHint.hidden = false;
      }

      // Gently speed up slightly as score grows
      const targetSpeed = Math.max(88, 138 - Math.floor(snakeState.berriesEaten * 2.5));
      if (targetSpeed !== snakeState.speedMs) {
        snakeState.speedMs = targetSpeed;
        clearInterval(snakeState.loopId);
        snakeState.loopId = setInterval(stepSnake, snakeState.speedMs);
      }
    } else if (snakeState.coffee && next.x === snakeState.coffee.x && next.y === snakeState.coffee.y) {
      snakeState.score += 30;
      snakeState.coffeesEaten += 1;
      grew = true;
      snakeState.coffee = null;
      snakeCoffeeHint.hidden = true;
      playPop(960);
    }

    if (!grew) {
      snakeState.body.pop();
    }

    // Tick bonus coffee countdown
    if (snakeState.coffee) {
      snakeState.coffee.ttl -= 1;
      if (snakeState.coffee.ttl <= 0) {
        snakeState.coffee = null;
        snakeCoffeeHint.hidden = true;
      }
    }

    snakeScoreEl.textContent = String(snakeState.score);
    drawSnake();
  }

  function endSnakeGame() {
    clearInterval(snakeState.loopId);
    snakeState.loopId = null;
    snakeState.running = false;
    snakeState.gameOver = true;
    snakeStartBtn.textContent = '▶ Play';
    playPop(340);

    const detail = `${snakeState.berriesEaten} 🍓${snakeState.coffeesEaten ? ` • ${snakeState.coffeesEaten} 🧊` : ''}`;
    const isBest = snakeState.score > 0 ? recordGameScore('snake', snakeState.score, { detail }) : false;

    snakeOverlayBadge.hidden = !isBest;
    snakeOverlayTitle.textContent = isBest ? '🏆 Iconic Snake Run!' : '🍓 Bonk! Cozy Run Over';
    snakeOverlayText.textContent = `Final Score: ${snakeState.score} pts (${detail})`;
    snakeOverlayBtn.textContent = '↺ Play Again';
    snakeOverlay.hidden = false;
    drawSnake();
  }

  function drawSnake() {
    const ctx = snakeCtx;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const vibe = document.documentElement.getAttribute('data-vibe');
    const isPurple = vibe === 'purple-sector';
    const isHoliday = vibe === 'holiday';

    const bgA = isPurple
      ? isDark ? '#180f2e' : '#f4ebff'
      : isHoliday
        ? isDark ? '#13241f' : '#fff8f5'
        : isDark ? '#211936' : '#fff8fa';
    const bgB = isPurple
      ? isDark ? '#1e1338' : '#ede0ff'
      : isHoliday
        ? isDark ? '#1a2f28' : '#f2f8f4'
        : isDark ? '#271e40' : '#ffeff5';
    const bodyColor = isPurple
      ? '#b84dff'
      : isHoliday
        ? (isDark ? '#e85d75' : '#c93b52')
        : isDark ? '#ff8aa4' : '#ff7792';
    const bodyTailColor = isPurple
      ? '#d978ff'
      : isHoliday
        ? (isDark ? '#59c998' : '#2d7a59')
        : isDark ? '#ffb0c2' : '#ffa1b5';

    // Cozy pastel checkered board
    for (let y = 0; y < SNAKE_GRID; y++) {
      for (let x = 0; x < SNAKE_GRID; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? bgA : bgB;
        ctx.fillRect(x * CELL_PX, y * CELL_PX, CELL_PX, CELL_PX);
      }
    }

    // Draw Strawberry 🍓
    if (snakeState.strawberry) {
      const sx = snakeState.strawberry.x * CELL_PX + CELL_PX / 2;
      const sy = snakeState.strawberry.y * CELL_PX + CELL_PX / 2;
      ctx.font = '15px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🍓', sx, sy + 1);
    }

    // Draw Bonus Iced Black Coffee Cup 🧊 with countdown ring
    if (snakeState.coffee) {
      const cx = snakeState.coffee.x * CELL_PX + CELL_PX / 2;
      const cy = snakeState.coffee.y * CELL_PX + CELL_PX / 2;
      ctx.save();
      ctx.strokeStyle = isPurple ? '#f262ff' : '#ffb347';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, CELL_PX * 0.48, -Math.PI / 2, -Math.PI / 2 + (snakeState.coffee.ttl / 42) * Math.PI * 2);
      ctx.stroke();
      ctx.font = '14px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🧊', cx, cy + 1);
      ctx.restore();
    }

    // Draw Mochi Snake body segments (tail -> head)
    for (let i = snakeState.body.length - 1; i >= 0; i--) {
      const seg = snakeState.body[i];
      const px = seg.x * CELL_PX + CELL_PX / 2;
      const py = seg.y * CELL_PX + CELL_PX / 2;
      const isHead = i === 0;
      const radius = isHead ? CELL_PX * 0.48 : Math.max(CELL_PX * 0.34, CELL_PX * (0.45 - i * 0.004));

      ctx.fillStyle = i % 2 === 0 ? bodyColor : bodyTailColor;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();

      if (isHead) {
        // Cute blushing eyes facing direction of travel
        const dx = snakeState.dir.x;
        const dy = snakeState.dir.y;
        const eyeOff1 = dy !== 0 ? { x: -3.5, y: dy * 2.5 } : { x: dx * 2.5, y: -3.5 };
        const eyeOff2 = dy !== 0 ? { x: 3.5, y: dy * 2.5 } : { x: dx * 2.5, y: 3.5 };

        ctx.fillStyle = '#3b2030';
        ctx.beginPath();
        ctx.arc(px + eyeOff1.x, py + eyeOff1.y, 2.1, 0, Math.PI * 2);
        ctx.arc(px + eyeOff2.x, py + eyeOff2.y, 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px + eyeOff1.x - 0.6, py + eyeOff1.y - 0.6, 0.8, 0, Math.PI * 2);
        ctx.arc(px + eyeOff2.x - 0.6, py + eyeOff2.y - 0.6, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  snakeStartBtn.addEventListener('click', () => {
    if (snakeState.running && !snakeState.paused) pauseSnake(false);
    else startSnake();
  });

  snakeOverlayBtn.addEventListener('click', () => startSnake());
  snakeRestartBtn.addEventListener('click', () => {
    resetSnakeData();
    startSnake();
  });

  snakePadPause.addEventListener('click', () => {
    if (snakeState.running && !snakeState.paused) pauseSnake(false);
    else startSnake();
  });

  document.querySelectorAll('[data-snake-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const d = map[btn.dataset.snakeDir];
      if (d) queueSnakeDirection(d[0], d[1]);
    });
  });

  // Touch swipe on Snake canvas (prevents accidental page scroll on mobile)
  let snakeTouchStart = null;
  snakeCanvas.addEventListener('touchstart', (e) => {
    if (e.touches[0]) snakeTouchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  snakeCanvas.addEventListener('touchmove', (e) => {
    if (snakeTouchStart) e.preventDefault();
  }, { passive: false });
  snakeCanvas.addEventListener('touchend', (e) => {
    if (!snakeTouchStart || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - snakeTouchStart.x;
    const dy = e.changedTouches[0].clientY - snakeTouchStart.y;
    snakeTouchStart = null;
    if (Math.hypot(dx, dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) queueSnakeDirection(dx > 0 ? 1 : -1, 0);
    else queueSnakeDirection(0, dy > 0 ? 1 : -1);
  }, { passive: true });

  // ============================================================
  // GAME 2: 🍡 MOCHI 2048 (Pastel Pastry Merge Puzzle)
  // ============================================================
  const grid2048El = document.getElementById('grid2048');
  const g2048ScoreEl = document.getElementById('g2048Score');
  const g2048MaxTileEl = document.getElementById('g2048MaxTile');
  const g2048NewBtn = document.getElementById('g2048NewBtn');
  const g2048SaveBtn = document.getElementById('g2048SaveBtn');
  const g2048Overlay = document.getElementById('g2048Overlay');
  const g2048OverlayBadge = document.getElementById('g2048OverlayBadge');
  const g2048OverlayTitle = document.getElementById('g2048OverlayTitle');
  const g2048OverlayText = document.getElementById('g2048OverlayText');
  const g2048OverlayBtn = document.getElementById('g2048OverlayBtn');

  const g2048 = {
    board: Array(16).fill(0),
    score: 0,
    over: false,
    wonRecorded: false,
    scoreSaved: false,
    lastNewIdx: -1,
    mergedIndices: new Set(),
  };

  function get2048MaxTile() {
    return Math.max(2, ...g2048.board);
  }

  function spawn2048Tile() {
    const empty = [];
    g2048.board.forEach((v, i) => {
      if (v === 0) empty.push(i);
    });
    if (empty.length === 0) return -1;
    const idx = empty[Math.floor(Math.random() * empty.length)];
    g2048.board[idx] = Math.random() < 0.88 ? 2 : 4;
    return idx;
  }

  function init2048() {
    g2048.board = Array(16).fill(0);
    g2048.score = 0;
    g2048.over = false;
    g2048.wonRecorded = false;
    g2048.scoreSaved = false;
    g2048.mergedIndices = new Set();
    spawn2048Tile();
    g2048.lastNewIdx = spawn2048Tile();
    g2048Overlay.hidden = true;
    render2048();
  }

  function render2048() {
    grid2048El.innerHTML = '';
    g2048.board.forEach((val, idx) => {
      const cell = document.createElement('div');
      cell.className = 'tile-2048';
      if (val > 0) {
        cell.setAttribute('data-val', String(val));
        if (idx === g2048.lastNewIdx) cell.classList.add('pop-new');
        else if (g2048.mergedIndices.has(idx)) cell.classList.add('pop-merge');

        const em = document.createElement('span');
        em.className = 't-emoji';
        em.textContent = PASTRY_TILES[val] || '👑';

        const num = document.createElement('span');
        num.className = 't-num';
        num.textContent = String(val);

        cell.append(em, num);
      }
      grid2048El.appendChild(cell);
    });

    const maxTile = get2048MaxTile();
    g2048ScoreEl.textContent = String(g2048.score);
    g2048MaxTileEl.textContent = `${PASTRY_TILES[maxTile] || '👑'} ${maxTile}`;
  }

  function slideLine(line) {
    const nonZero = line.filter((v) => v !== 0);
    const out = [];
    const mergedPositions = [];
    let gained = 0;

    for (let i = 0; i < nonZero.length; i++) {
      if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
        const merged = nonZero[i] * 2;
        out.push(merged);
        mergedPositions.push(out.length - 1);
        gained += merged;
        i++;
      } else {
        out.push(nonZero[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return { out, gained, mergedPositions };
  }

  function has2048Moves() {
    if (g2048.board.includes(0)) return true;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const v = g2048.board[r * 4 + c];
        if (c < 3 && v === g2048.board[r * 4 + c + 1]) return true;
        if (r < 3 && v === g2048.board[(r + 1) * 4 + c]) return true;
      }
    }
    return false;
  }

  function move2048(dir) {
    if (g2048.over) return;
    let moved = false;
    let totalGained = 0;
    const newBoard = [...g2048.board];
    const mergedSet = new Set();

    for (let i = 0; i < 4; i++) {
      const indices = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') indices.push(i * 4 + j);
        else if (dir === 'right') indices.push(i * 4 + (3 - j));
        else if (dir === 'up') indices.push(j * 4 + i);
        else if (dir === 'down') indices.push((3 - j) * 4 + i);
      }

      const orig = indices.map((idx) => g2048.board[idx]);
      const { out, gained, mergedPositions } = slideLine(orig);
      totalGained += gained;

      indices.forEach((boardIdx, pos) => {
        if (newBoard[boardIdx] !== out[pos]) moved = true;
        newBoard[boardIdx] = out[pos];
        if (mergedPositions.includes(pos)) mergedSet.add(boardIdx);
      });
    }

    if (!moved) return;

    g2048.board = newBoard;
    g2048.score += totalGained;
    g2048.mergedIndices = mergedSet;
    g2048.lastNewIdx = spawn2048Tile();
    playPop(totalGained > 0 ? Math.min(960, 620 + totalGained * 2) : 520);
    render2048();

    const maxTile = get2048MaxTile();
    if (maxTile >= 2048 && !g2048.wonRecorded) {
      g2048.wonRecorded = true;
      celebrate(60);
      showToast('👑 You merged the 2048 Royal Mochi!!');
    }

    if (!has2048Moves()) {
      g2048.over = true;
      finish2048Run();
    }
  }

  function finish2048Run() {
    if (g2048.score <= 0) {
      showToast('Make a few merges first before saving your 2048 run! 🍡');
      return;
    }
    const maxTile = get2048MaxTile();
    const detail = `Top tile: ${PASTRY_TILES[maxTile] || '👑'} ${maxTile}`;
    const isBest = !g2048.scoreSaved
      ? recordGameScore('2048', g2048.score, { maxTile, detail })
      : false;
    g2048.scoreSaved = true;

    g2048OverlayBadge.hidden = !isBest;
    g2048OverlayTitle.textContent = maxTile >= 2048 ? '👑 Royal Mochi Victory!' : '🍡 Cozy Run Saved!';
    g2048OverlayText.textContent = `Score: ${g2048.score} pts • ${detail}`;
    g2048Overlay.hidden = false;
  }

  g2048NewBtn.addEventListener('click', () => {
    playPop(620);
    init2048();
  });
  g2048OverlayBtn.addEventListener('click', () => {
    playPop(660);
    init2048();
  });
  g2048SaveBtn.addEventListener('click', () => {
    g2048.over = true;
    finish2048Run();
  });

  document.querySelectorAll('[data-2048-dir]').forEach((btn) => {
    btn.addEventListener('click', () => move2048(btn.dataset['2048Dir']));
  });

  let touch2048Start = null;
  grid2048El.addEventListener('touchstart', (e) => {
    if (e.touches[0]) touch2048Start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  grid2048El.addEventListener('touchmove', (e) => {
    if (touch2048Start) e.preventDefault();
  }, { passive: false });
  grid2048El.addEventListener('touchend', (e) => {
    if (!touch2048Start || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touch2048Start.x;
    const dy = e.changedTouches[0].clientY - touch2048Start.y;
    touch2048Start = null;
    if (Math.hypot(dx, dy) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? 'right' : 'left');
    else move2048(dy > 0 ? 'down' : 'up');
  }, { passive: true });

  // ============================================================
  // GAME 3: 🃏 MOCHI MEMORY MATCH (3D Flip Challenge)
  // ============================================================
  const memoryGridEl = document.getElementById('memoryGrid');
  const memMovesEl = document.getElementById('memMoves');
  const memTimeEl = document.getElementById('memTime');
  const memPairsEl = document.getElementById('memPairs');
  const memRestartBtn = document.getElementById('memRestartBtn');
  const memOverlay = document.getElementById('memOverlay');
  const memOverlayBadge = document.getElementById('memOverlayBadge');
  const memOverlayTitle = document.getElementById('memOverlayTitle');
  const memOverlayText = document.getElementById('memOverlayText');
  const memOverlayBtn = document.getElementById('memOverlayBtn');

  const mem = {
    cards: [],
    flipped: [],
    matchedCount: 0,
    moves: 0,
    seconds: 0,
    timerId: null,
    locked: false,
  };

  function formatMemClock(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function initMemoryGame() {
    clearInterval(mem.timerId);
    mem.timerId = null;
    mem.flipped = [];
    mem.matchedCount = 0;
    mem.moves = 0;
    mem.seconds = 0;
    mem.locked = false;
    memOverlay.hidden = true;

    const deck = shuffleArray([...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS]);
    mem.cards = deck.map((symbol, idx) => ({ id: idx, symbol, matched: false }));

    memMovesEl.textContent = '0';
    memTimeEl.textContent = '00:00';
    memPairsEl.textContent = '0/8';

    memoryGridEl.innerHTML = '';
    mem.cards.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mem-card';
      btn.dataset.cardIdx = String(idx);
      btn.setAttribute('aria-label', `Memory card ${idx + 1}`);

      const back = document.createElement('span');
      back.className = 'mem-face mem-back';
      back.textContent = '✦';

      const front = document.createElement('span');
      front.className = 'mem-face mem-front';
      front.textContent = card.symbol;

      btn.append(back, front);
      btn.addEventListener('click', () => flipMemoryCard(idx, btn));
      memoryGridEl.appendChild(btn);
    });
  }

  function flipMemoryCard(idx, btnEl) {
    const card = mem.cards[idx];
    if (!card || card.matched || mem.locked) return;
    if (mem.flipped.some((f) => f.idx === idx)) return;

    // Start stopwatch on first flip
    if (!mem.timerId) {
      mem.timerId = setInterval(() => {
        mem.seconds += 1;
        memTimeEl.textContent = formatMemClock(mem.seconds);
      }, 1000);
    }

    btnEl.classList.add('flipped');
    playPop(660);
    mem.flipped.push({ idx, card, el: btnEl });

    if (mem.flipped.length < 2) return;

    mem.moves += 1;
    memMovesEl.textContent = String(mem.moves);
    mem.locked = true;

    const [first, second] = mem.flipped;
    if (first.card.symbol === second.card.symbol) {
      first.card.matched = true;
      second.card.matched = true;
      first.el.classList.add('matched');
      second.el.classList.add('matched');
      mem.matchedCount += 1;
      memPairsEl.textContent = `${mem.matchedCount}/8`;
      mem.flipped = [];
      mem.locked = false;
      playPop(880);

      if (mem.matchedCount === MEMORY_SYMBOLS.length) {
        completeMemoryGame();
      }
    } else {
      setTimeout(() => {
        first.el.classList.remove('flipped');
        second.el.classList.remove('flipped');
        mem.flipped = [];
        mem.locked = false;
      }, 620);
    }
  }

  function completeMemoryGame() {
    clearInterval(mem.timerId);
    mem.timerId = null;

    // Higher score = fewer moves & faster time!
    const score = Math.max(100, 1600 - mem.moves * 30 - mem.seconds * 5);
    const clock = formatMemClock(mem.seconds);
    const detail = `${mem.moves} moves • ${clock}`;
    const isBest = recordGameScore('memory', score, {
      moves: mem.moves,
      seconds: mem.seconds,
      detail,
    });

    if (!isBest) {
      playChime();
      celebrate(36);
    }

    memOverlayBadge.hidden = !isBest;
    memOverlayTitle.textContent = isBest ? '🏆 Lightning Memory PB!' : '🎉 All 8 Pairs Matched!';
    memOverlayText.textContent = `Score: ${score} pts (${detail})`;
    memOverlay.hidden = false;
  }

  memRestartBtn.addEventListener('click', () => {
    playPop(640);
    initMemoryGame();
  });
  memOverlayBtn.addEventListener('click', () => {
    playPop(680);
    initMemoryGame();
  });

  // ============================================================
  // Global Game Keyboard Handler (No scroll, never fires in inputs!)
  // ============================================================
  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  window.addEventListener('keydown', (e) => {
    if (activeView !== 'games') return;
    if (bridge().isAnyModalOpen && bridge().isAnyModalOpen()) return;
    if (isEditableTarget(document.activeElement)) return;

    const navKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '];
    if (navKeys.includes(e.key) || e.code === 'Space') {
      e.preventDefault();
    }

    if (activeGame === 'snake') {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') queueSnakeDirection(0, -1);
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') queueSnakeDirection(0, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') queueSnakeDirection(-1, 0);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') queueSnakeDirection(1, 0);
      else if (e.code === 'Space') {
        if (snakeState.running && !snakeState.paused) pauseSnake(false);
        else startSnake();
      }
    } else if (activeGame === '2048') {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move2048('up');
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move2048('down');
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move2048('left');
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move2048('right');
    } else if (extraGames[activeGame] && typeof extraGames[activeGame].onKeyDown === 'function') {
      extraGames[activeGame].onKeyDown(e);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (activeView !== 'games') return;
    if (extraGames[activeGame] && typeof extraGames[activeGame].onKeyUp === 'function') {
      extraGames[activeGame].onKeyUp(e);
    }
  });

  // Redraw active canvas automatically when theme or vibe changes
  const themeObserver = new MutationObserver(() => {
    if (activeView === 'games') {
      redrawActiveCanvas();
    }
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-vibe'],
  });

  // Expose helper for app.js, planner.js, and games-extra.js
  window.MochiArcade = {
    registerGame: (id, handlers) => {
      extraGames[id] = handlers;
      syncBestHudNumbers();
      if (activeView === 'games' && activeGame === id && handlers && typeof handlers.draw === 'function') {
        handlers.draw();
      }
    },
    recordScore: (game, score, extra) => recordGameScore(game, score, extra),
    getBest: (game) => (scoresData.bests[game] ? scoresData.bests[game].score : 0),
    isActiveGame: (id) => activeView === 'games' && activeGame === id,
    getActiveView: () => activeView,
    getActiveGame: () => activeGame,
  };

  window.MochiGames = {
    getActiveView: () => activeView,
    switchView: (viewName, playClick = true) => switchView(viewName, playClick),
    pauseAll: () => pauseAllActiveGames(true),
    reloadScores: () => {
      scoresData = loadScoresData();
      syncBestHudNumbers();
      renderHighScoresView();
    },
  };

  // ============================================================
  // Initialize Games & High Scores
  // ============================================================
  syncBestHudNumbers();
  resetSnakeData();
  init2048();
  initMemoryGame();
  renderHighScoresView();
  switchView('focus', false);
})();

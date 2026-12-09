/* ============================================================
   Mochi Pomo — App Logic, Chimes, Lo-Fi BGM & Custom Lists
   ============================================================ */

(() => {
  // Crash-proof scoped localStorage wrapper (preserves all existing keys; falls back to memory in strict WebViews)
  const localStorage = window.MochiStorage
    ? {
        getItem: (k) => window.MochiStorage.get(k),
        setItem: (k, v) => window.MochiStorage.set(k, v),
        removeItem: (k) => window.MochiStorage.remove(k),
      }
    : window.localStorage;

  const STORAGE_KEYS = {
    theme: 'mochi_pomo_theme',
    settings: 'mochi_pomo_settings',
    stats: 'mochi_pomo_stats',
    legacyTasks: 'mochi_pomo_tasks',
    lists: 'mochi_pomo_lists_v2',
    activeListId: 'mochi_pomo_active_list',
    pinnedTask: 'mochi_pomo_pinned_task',
    sound: 'mochi_pomo_sound',
    lofi: 'mochi_pomo_lofi_prefs',
    sidebarTab: 'mochi_pomo_sidebar_tab',
    wardrobe: 'mochi_pomo_wardrobe',
    cats: 'mochi_pomo_cat_album',
    vibe: 'mochi_pomo_vibe',
    streak: 'mochi_pomo_streak',
    scratchpadDraft: 'mochi_pomo_scratchpad_draft',
    caughtBunnies: 'mochi_pomo_caught_bunnies',
    userProfile: 'mochi_pomo_user_profile',
    highScores: 'mochi_pomo_high_scores',
    snow: 'mochi_pomo_snow',
    holidayStyle: 'mochi_pomo_holiday_style',
    guideSeen: 'mochi_pomo_guide_seen',
    plannerCountdowns: 'mochi_pomo_countdowns',
    plannerEvents: 'mochi_pomo_planner_events',
    plannerBlocks: 'mochi_pomo_time_blocks',
    plannerHours: 'mochi_pomo_schedule_hours',
    easterEggs: 'mochi_pomo_easter_eggs',
    focusPrefs: 'mochi_pomo_focus_prefs',
    worldClock: 'mochi_pomo_world_clock',
    focusHeatmap: 'mochi_pomo_focus_heatmap',
  };

  const HOLIDAY_STYLE_QUIPS = {
    plain: 'Classic plain mochi — cozy & timeless! 🍓',
    santa: 'Ho ho ho! Festive villain energy engaged! 🎅✨',
    reindeer: 'Rudolph-mochi reporting for cozy duty! 🦌🔴',
    scarf: 'Bundled up snug in my knit scarf! 🧣☕',
    holly: 'Decked out with holly & winter ribbon! 🎀🌿',
    earmuffs: 'Toasty ears, zero distractions! 🎧❄️',
    speedster: 'Purple Sector goggles on — fastest lap mode! 🏎️💜',
    crown: 'All hail the Golden Mystery Monarch! 👑✨',
  };

  const MASCOT_SPRITES = {
    base: './assets/mochi-base.png',
    holidayVillain: './assets/mochi-holiday-villain.png',
    goldenCrown: './assets/mochi-golden-crown.png',
    purpleSpeedster: './assets/mochi-purple-speedster.png',
    coquetteBow: './assets/mochi-coquette-bow.png',
    sailorCollar: './assets/mochi-sailor-collar.png',
    stargazerHelmet: './assets/mochi-stargazer-helmet.png',
    reindeerAntlers: './assets/mochi-reindeer-antlers.png',
    cozyScarf: './assets/mochi-cozy-scarf.png',
    hollyBow: './assets/mochi-holly-bow.png',
    winterEarmuffs: './assets/mochi-winter-earmuffs.png',
  };

  const OUTFIT_SPRITE_MAP = {
    default: MASCOT_SPRITES.base,
    ribbon: MASCOT_SPRITES.coquetteBow,
    sailor: MASCOT_SPRITES.sailorCollar,
    stargazer: MASCOT_SPRITES.stargazerHelmet,
    villain: MASCOT_SPRITES.holidayVillain,
  };

  const STYLE_SPRITE_MAP = {
    santa: MASCOT_SPRITES.holidayVillain,
    reindeer: MASCOT_SPRITES.reindeerAntlers,
    scarf: MASCOT_SPRITES.cozyScarf,
    holly: MASCOT_SPRITES.hollyBow,
    earmuffs: MASCOT_SPRITES.winterEarmuffs,
    speedster: MASCOT_SPRITES.purpleSpeedster,
    crown: MASCOT_SPRITES.goldenCrown,
  };

  const CALICO_CAT_SPRITE = './assets/cat-tuna-tin.png';

  const ROULETTE_SLICES = [
    { emoji: '🏃', short: 'Step Sprint', text: '5-minute indoor step sprint!', color: '#ffb3c6' },
    { emoji: '🧊', short: 'Iced Coffee', text: 'Sip iced coffee & hydrate!', color: '#ffd6a5' },
    { emoji: '🧘', short: 'Stretch', text: 'Shoulder & neck stretch reset!', color: '#fdffb6' },
    { emoji: '🎤', short: 'Sing Chorus', text: 'Sing one acoustic chorus out loud!', color: '#caffbf' },
    { emoji: '👀', short: 'Eye Rest', text: '20-20-20 distant window eye rest!', color: '#a0e7ff' },
    { emoji: '💃', short: 'Desk Dance', text: '2-minute cozy desk dance reset!', color: '#c8b6ff' },
    { emoji: '🌿', short: 'Box Breath', text: 'Deep 4-4-4-4 box breathing!', color: '#ffc6ff' },
    { emoji: '🧹', short: 'Mini Tidy', text: 'Quick 60-second desk surface tidy!', color: '#ffd8be' },
  ];

  const INFODUMP_CARDS = [
    {
      tag: '🌌 Space Trivia',
      text: 'A single teaspoon of neutron star matter weighs roughly as much as Mount Everest (~10 million tons)!',
    },
    {
      tag: '🌌 Space Trivia',
      text: 'On Uranus and Neptune, extreme atmospheric pressure squeezes carbon atoms into literal raining diamonds.',
    },
    {
      tag: '🌌 Space Trivia',
      text: 'Saturn’s north pole has a persistent jet-stream storm shaped like a crisp, planet-sized hexagon—two Earths wide!',
    },
    {
      tag: '🌌 Space Trivia',
      text: 'Voyager 1 is over 24 billion km away and still sends back whispers on a 23-watt transmitter—weaker than a fridge bulb.',
    },
    {
      tag: '🌌 Space Trivia',
      text: 'One day on Venus (a full spin) takes 243 Earth days—longer than its entire 225-day year around the Sun.',
    },
    {
      tag: '🧬 STEM Fact',
      text: 'Octopuses have three hearts, blue copper-based blood, and two-thirds of their neurons live directly inside their arms!',
    },
    {
      tag: '🧬 STEM Fact',
      text: 'Mantis shrimp punch so fast (~50 mph) they boil the water around their claws, causing a tiny flash of light called sonoluminescence.',
    },
    {
      tag: '🧬 STEM Fact',
      text: 'Bananas contain trace potassium-40, making them ever-so-slightly radioactive—scientists even joke about the "Banana Equivalent Dose."',
    },
    {
      tag: '🧬 STEM Fact',
      text: 'Some enzymes speed up reactions inside your cells using quantum tunneling—protons literally teleport through energy barriers!',
    },
    {
      tag: '🧬 STEM Fact',
      text: 'Honey found sealed inside 3,000-year-old Egyptian tombs is still chemically edible thanks to its low moisture and natural acidity.',
    },
    {
      tag: '🎭 Dramatic Pep Talk',
      text: 'The ancient scrolls foretold you would sip water and unclench your jaw during this break, Chosen One. Fulfill the prophecy!',
    },
    {
      tag: '🎭 Dramatic Pep Talk',
      text: 'Plot twist: YOU are the main character and this 5-minute break is the iconic slow-motion training montage before victory.',
    },
    {
      tag: '🎭 Dramatic Pep Talk',
      text: 'Your neurons are currently throwing confetti and holding tiny iced espresso cups in honor of your focus sprint. Iconic behavior.',
    },
    {
      tag: '🎭 Dramatic Pep Talk',
      text: 'Roll your shoulders back like a villain mastermind surveying their cozy empire—then hydrate like an absolute legend.',
    },
    {
      tag: '🎭 Dramatic Pep Talk',
      text: 'Breaking news: local superstar just survived another focus lap with immaculate vibes. Rest your eyes, champion!',
    },
  ];

  const MOCHI_OUTFITS = [
    {
      id: 'default',
      name: 'Classic Sprout',
      emoji: '🍓',
      reqPomos: 0,
      desc: 'Fresh pastel sprout for everyday cozy sprints.',
      quip: 'Back to classic mochi vibes! 🍓',
    },
    {
      id: 'ribbon',
      name: 'Coquette Ribbon Bow',
      emoji: '🎀',
      reqPomos: 1,
      desc: 'Oversized satin pink bow with dainty fluttering tails.',
      quip: 'Feeling extra coquette & cute today! 🎀✨',
    },
    {
      id: 'sailor',
      name: 'Preppy Sailor Collar',
      emoji: '⚓',
      reqPomos: 2,
      desc: 'Crisp navy sailor collar, beret & strawberry tie.',
      quip: 'All aboard the SS Cozy Focus! ⚓🍓',
    },
    {
      id: 'stargazer',
      name: 'Stargazer Helmet',
      emoji: '🪐',
      reqPomos: 3,
      desc: 'Observatory glass bubble dome with orbiting star.',
      quip: 'Houston, entering deep focus orbit! 🪐✨',
    },
    {
      id: 'villain',
      name: 'Villain Mastermind Cape',
      emoji: '🧛',
      reqPomos: 4,
      desc: 'Dramatic high-collared cape for late-night mischief plotting.',
      quip: 'Heheh... plotting adorable world domination! 😈✨',
    },
  ];

  const NEIGHBORHOOD_CATS = [
    {
      id: 'miso',
      name: 'Miso',
      bio: 'Ginger tabby who teleports the second a tuna can clicks open.',
      body: '#f7a663',
      earInner: '#ffd1dc',
      accent: '#d97b38',
      chest: '#fff3e2',
      eyes: '#3b241d',
      pattern: 'tabby',
    },
    {
      id: 'boba',
      name: 'Boba',
      bio: 'Distinguished tuxedo gentleman from the alleyway café.',
      body: '#353142',
      earInner: '#f4b5c8',
      accent: '#23202e',
      chest: '#ffffff',
      eyes: '#ffd166',
      pattern: 'tuxedo',
    },
    {
      id: 'nori',
      name: 'Nori',
      bio: 'Sleek midnight void cat who plots harmless 1 AM zoomies.',
      body: '#251f33',
      earInner: '#a77db5',
      accent: '#181322',
      chest: '#251f33',
      eyes: '#ffe066',
      pattern: 'void',
    },
    {
      id: 'latte',
      name: 'Latte',
      bio: 'Toasted-marshmallow Siamese who smells faintly of iced espresso.',
      body: '#f6e7d8',
      earInner: '#e6b8a2',
      accent: '#593a2e',
      chest: '#fffaf4',
      eyes: '#6fb6ff',
      pattern: 'siamese',
    },
    {
      id: 'puff',
      name: 'Mochi-Puff',
      bio: 'Soft patchwork calico who collects hair ties and naps on notes.',
      body: '#fff5ec',
      earInner: '#ffb8ca',
      accent: '#f29f6d',
      patch2: '#4e3942',
      chest: '#ffffff',
      eyes: '#3f2a33',
      pattern: 'calico',
    },
    {
      id: 'sesame',
      name: 'Sesame',
      bio: 'Round silver-gray floof who gently judges your posture until you stretch.',
      body: '#b4bac9',
      earInner: '#f5c2d1',
      accent: '#8890a6',
      chest: '#eceff7',
      eyes: '#3d4559',
      pattern: 'fold',
    },
  ];

  const POSITIVITY_QUOTES = [
    {
      text: 'Small, gentle steps taken consistently bloom into something extraordinary.',
      author: 'Cozy Desk Note',
      tag: 'Gentle Reminder',
    },
    {
      text: 'You do not have to feel 100% ready to begin—starting softly still counts as courage.',
      author: 'Iced Espresso Wisdom',
      tag: 'Soft Courage',
    },
    {
      text: 'Progress is allowed to look peaceful. You can move forward without burning out.',
      author: 'Pastel Cloud Journal',
      tag: 'Calm Momentum',
    },
    {
      text: 'Every 25-minute sprint is a love letter to your future self.',
      author: 'Mochi Pomo Club',
      tag: 'Kind Focus',
    },
    {
      text: 'Rest is not the opposite of productivity; it is the soil where fresh ideas grow.',
      author: 'Slow Living Notes',
      tag: 'Cozy Rest',
    },
    {
      text: 'Be proud of how quietly and faithfully you keep showing up for your dreams.',
      author: 'Starlight Diary',
      tag: 'Self-Kindness',
    },
    {
      text: 'Done and cozy beats stressed and perfect every single time.',
      author: 'Soft Girl Study Guide',
      tag: 'Gentle Perfection',
    },
    {
      text: 'Even on slow days, a single focused chapter or finished task is a real victory.',
      author: 'Strawberry Tea Notes',
      tag: 'Micro-Wins',
    },
    {
      text: 'Your pace is allowed to be uniquely yours—flowers never rush to bloom.',
      author: 'Garden Notebook',
      tag: 'Soft Growth',
    },
    {
      text: 'Breathe in calm, unclench your jaw, drop your shoulders—you are doing wonderfully.',
      author: 'Mindful Break Card',
      tag: 'Reset & Breathe',
    },
    {
      text: 'Curiosity makes hard tasks feel lighter. Ask: what is one tiny piece I can enjoy right now?',
      author: 'Creative Spark Notes',
      tag: 'Playful Focus',
    },
    {
      text: 'You have already survived 100% of your toughest days and grown softer and wiser through them.',
      author: 'Evening Sky Reminder',
      tag: 'Quiet Strength',
    },
    {
      text: 'A tidy little intention is stronger than a mountain of pressure.',
      author: 'Minimalist Cozy Desk',
      tag: 'Clear Mind',
    },
    {
      text: 'Celebrate the effort, not just the finish line—showing up is the hardest magic.',
      author: 'Golden Hour Notes',
      tag: 'Daily Sparkle',
    },
    {
      text: 'Give yourself the same warmth and patience you so effortlessly give your best friend.',
      author: 'Bestie Affirmation',
      tag: 'Warm Heart',
    },
    {
      text: 'Today holds tiny unexpected joys—stay open, stay hydrated, and take it one pomo at a time.',
      author: 'Sunny Window Sill',
      tag: 'Fresh Start',
    },
  ];

  const DAILY_MANTRAS = [
    "You don't have to finish everything at once—just show up kindly for this one sprint.",
    'Unclench your shoulders, take a sip of water, and let this session feel light.',
    'One tiny finished task is worth more than ten overwhelming plans.',
    'You are allowed to work at a peaceful pace and still do amazing things.',
    'Focus gently, rest deeply, and cheer for every single check mark today.',
  ];

  const VALID_CHIMES = ['music-box', 'wind-chime', 'kitty-purr', 'classic-bell'];

  const DEFAULT_SETTINGS = {
    focus: 25,
    short: 5,
    long: 15,
    autoStart: false,
    chimeStyle: 'music-box',
  };

  const PRIO_META = {
    chill: { label: '🌸 Chill', cls: 'prio-chill' },
    soon: { label: '⭐ Soon', cls: 'prio-soon' },
    urgent: { label: '🎀 Must-do', cls: 'prio-urgent' },
  };

  const MODE_META = {
    focus: {
      label: 'Focus Time',
      startText: 'Start Focus',
      resumeText: 'Resume Focus',
      idleBubble: "Let's do a cozy sprint! ✨",
      runningBubbles: [
        'You got this! Tiny steps ✨',
        'Deep cozy focus mode 🍓',
        'Cheering you on quietly~ 💕',
        'Stay hydrated & steady! 💧',
      ],
      doneBubble: 'Yay! Focus sprint complete! 🎉',
      greeting: 'ready to cozy-focus?',
    },
    short: {
      label: 'Short Break',
      startText: 'Start Break',
      resumeText: 'Resume Break',
      idleBubble: 'Time to stretch & sip tea 🍵',
      runningBubbles: [
        'Rest your eyes for a bit 🌿',
        'Deep breath in... and out~ ☁️',
        'Roll your shoulders gently ✨',
      ],
      doneBubble: 'Refreshed & ready again! 🌸',
      greeting: 'take a gentle breather~',
    },
    long: {
      label: 'Long Break',
      startText: 'Start Rest',
      resumeText: 'Resume Rest',
      idleBubble: 'You earned a dreamy rest! 🌙',
      runningBubbles: [
        'Grab a snack & recharge 🍡',
        'Floating on a pastel cloud ☁️',
        'So proud of your focus! ⭐',
      ],
      doneBubble: 'Recharged for a fresh cycle! 🌈',
      greeting: 'cozy recharge time~',
    },
  };

  // DOM References — Header & Timer
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const soundToggle = document.getElementById('soundToggle');
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.getElementById('settingsModal');
  const closeSettingsBtn = document.getElementById('closeSettingsBtn');
  const settingsForm = document.getElementById('settingsForm');
  const resetDefaultsBtn = document.getElementById('resetDefaultsBtn');
  const focusMinInput = document.getElementById('focusMinInput');
  const shortMinInput = document.getElementById('shortMinInput');
  const longMinInput = document.getElementById('longMinInput');
  const autoStartInput = document.getElementById('autoStartInput');
  const autoZenInput = document.getElementById('autoZenInput');
  const calmModeInput = document.getElementById('calmModeInput');
  const zenModeBtn = document.getElementById('zenModeBtn');
  const exitZenBtn = document.getElementById('exitZenBtn');
  const zenAudioBar = document.getElementById('zenAudioBar');
  const zenLofiToggle = document.getElementById('zenLofiToggle');
  const zenLofiText = document.getElementById('zenLofiText');
  const zenMuteToggle = document.getElementById('zenMuteToggle');
  const zenMuteIcon = document.getElementById('zenMuteIcon');
  const zenMuteText = document.getElementById('zenMuteText');
  const useCustomNameInput = document.getElementById('useCustomNameInput');
  const customNameRow = document.getElementById('customNameRow');
  const userNameInput = document.getElementById('userNameInput');
  const wakeLockInput = document.getElementById('wakeLockInput');
  const chimeStyleSelect = document.getElementById('chimeStyleSelect');
  const previewChimeBtn = document.getElementById('previewChimeBtn');
  const focusHeatmapGrid = document.getElementById('focusHeatmapGrid');
  const heatmapMonths = document.getElementById('heatmapMonths');
  const heatmapTotalBadge = document.getElementById('heatmapTotalBadge');
  const heatmapHoverDetail = document.getElementById('heatmapHoverDetail');
  const exportBackupBtn = document.getElementById('exportBackupBtn');
  const importBackupBtn = document.getElementById('importBackupBtn');
  const importBackupInput = document.getElementById('importBackupInput');
  const installPwaBtn = document.getElementById('installPwaBtn');
  const pwaStatusBadge = document.getElementById('pwaStatusBadge');

  // DOM References — Floating Mini-Timer (PiP) & Break Roulette
  const pipBtn = document.getElementById('pipBtn');
  const pipCanvas = document.getElementById('pipCanvas');
  const pipVideo = document.getElementById('pipVideo');
  const miniTimerDock = document.getElementById('miniTimerDock');
  const miniDockMode = document.getElementById('miniDockMode');
  const miniDockTime = document.getElementById('miniDockTime');
  const miniDockFill = document.getElementById('miniDockFill');
  const miniDockStartPause = document.getElementById('miniDockStartPause');
  const miniDockReset = document.getElementById('miniDockReset');
  const closeMiniDockBtn = document.getElementById('closeMiniDockBtn');

  // Top Nav Background Mini-Timer Pill Elements
  const navMiniDot = document.getElementById('navMiniDot');
  const navMiniMode = document.getElementById('navMiniMode');
  const navMiniTime = document.getElementById('navMiniTime');
  const navMiniPlayBtn = document.getElementById('navMiniPlayBtn');

  const rouletteBtn = document.getElementById('rouletteBtn');
  const openRouletteFromBreakBtn = document.getElementById('openRouletteFromBreakBtn');
  const rouletteModal = document.getElementById('rouletteModal');
  const closeRouletteBtn = document.getElementById('closeRouletteBtn');
  const rouletteWheelWrap = document.getElementById('rouletteWheelWrap');
  const rouletteWheelSvg = document.getElementById('rouletteWheelSvg');
  const rouletteResultBox = document.getElementById('rouletteResultBox');
  const rouletteResultEmoji = document.getElementById('rouletteResultEmoji');
  const rouletteResultText = document.getElementById('rouletteResultText');
  const spinWheelBtn = document.getElementById('spinWheelBtn');

  const modeTabs = Array.from(document.querySelectorAll('.mode-tab'));
  const modeLabel = document.getElementById('modeLabel');
  const statusGreeting = document.getElementById('statusGreeting');
  const timeDisplay = document.getElementById('timeDisplay');
  const ringProgress = document.getElementById('ringProgress');
  const ringOrbWrap = document.getElementById('ringOrbWrap');
  const cycleDots = Array.from(document.querySelectorAll('.cycle-dot'));

  const pinnedTaskBanner = document.getElementById('pinnedTaskBanner');
  const pinnedTaskText = document.getElementById('pinnedTaskText');
  const unpinTaskBtn = document.getElementById('unpinTaskBtn');

  const mascotStage = document.getElementById('mascotStage');
  const mascotBubble = document.getElementById('mascotBubble');
  const mascotSpriteWrap = document.getElementById('mascotSpriteWrap');
  const mascotSpriteImg = document.getElementById('mascotSpriteImg');
  const mascotSvg = document.querySelector('.mascot-svg');
  let mascotSpriteFailed = false;
  if (mascotSpriteImg) {
    mascotSpriteImg.addEventListener('error', () => {
      mascotSpriteFailed = true;
      syncMascotVisual();
    });
  }
  const mascotStyleBtn = document.getElementById('mascotStyleBtn');
  const holidayStyleDrawer = document.getElementById('holidayStyleDrawer');
  const closeHolidayStyleBtn = document.getElementById('closeHolidayStyleBtn');
  const holidayStyleChips = Array.from(document.querySelectorAll('.hstyle-chip'));
  const infodumpCard = document.getElementById('infodumpCard');
  const infodumpTag = document.getElementById('infodumpTag');
  const infodumpText = document.getElementById('infodumpText');
  const nextInfodumpBtn = document.getElementById('nextInfodumpBtn');

  // DOM References — Vibe Switcher (Cozy Solitude vs. Holiday vs. Purple Sector) & Snow
  const vibeCozyBtn = document.getElementById('vibeCozyBtn');
  const vibeHolidayBtn = document.getElementById('vibeHolidayBtn');
  const vibePurpleBtn = document.getElementById('vibePurpleBtn');
  const snowToggle = document.getElementById('snowToggle');
  const snowLayer = document.getElementById('snowLayer');
  const headerStreakVal = document.getElementById('headerStreakVal');

  // DOM References — Beginner "How to Pomo" Guide Modal
  const guideBtn = document.getElementById('guideBtn');
  const guideModal = document.getElementById('guideModal');
  const closeGuideBtn = document.getElementById('closeGuideBtn');
  const guideStepCards = Array.from(document.querySelectorAll('.guide-step-card'));
  const guideDots = Array.from(document.querySelectorAll('.guide-dot'));
  const guideBackBtn = document.getElementById('guideBackBtn');
  const guideNextBtn = document.getElementById('guideNextBtn');
  const guideDoneBtn = document.getElementById('guideDoneBtn');
  const headerBestStreakVal = document.getElementById('headerBestStreakVal');
  const purpleTelemetry = document.getElementById('purpleTelemetry');
  const teleStatus = document.getElementById('teleStatus');
  const teleStreak = document.getElementById('teleStreak');
  const teleBest = document.getElementById('teleBest');

  // DOM References — Collapsible "Plot-Bunny" Scratchpad Drawer
  const scratchpadToggle = document.getElementById('scratchpadToggle');
  const scratchpadDrawer = document.getElementById('scratchpadDrawer');
  const scratchpadBackdrop = document.getElementById('scratchpadBackdrop');
  const closeScratchpadBtn = document.getElementById('closeScratchpadBtn');
  const bunnyTagChips = Array.from(document.querySelectorAll('.bunny-tag-chip'));
  const scratchpadText = document.getElementById('scratchpadText');
  const scratchpadStatus = document.getElementById('scratchpadStatus');
  const scratchpadCount = document.getElementById('scratchpadCount');
  const catchBunnyBtn = document.getElementById('catchBunnyBtn');
  const copyScratchpadBtn = document.getElementById('copyScratchpadBtn');
  const clearScratchpadBtn = document.getElementById('clearScratchpadBtn');
  const caughtCount = document.getElementById('caughtCount');
  const caughtBunniesList = document.getElementById('caughtBunniesList');

  const wardrobeBtn = document.getElementById('wardrobeBtn');
  const wardrobeBadge = document.getElementById('wardrobeBadge');
  const wardrobeModal = document.getElementById('wardrobeModal');
  const closeWardrobeBtn = document.getElementById('closeWardrobeBtn');
  const wardrobeGrid = document.getElementById('wardrobeGrid');
  const lifetimePomosText = document.getElementById('lifetimePomosText');
  const wardrobeProgressText = document.getElementById('wardrobeProgressText');
  const tryOnModeInput = document.getElementById('tryOnModeInput');

  const catAlbumBtn = document.getElementById('catAlbumBtn');
  const catAlbumBadge = document.getElementById('catAlbumBadge');
  const catAlbumModal = document.getElementById('catAlbumModal');
  const closeCatAlbumBtn = document.getElementById('closeCatAlbumBtn');
  const catAlbumGrid = document.getElementById('catAlbumGrid');
  const totalTunaText = document.getElementById('totalTunaText');
  const catsFoundText = document.getElementById('catsFoundText');
  const summonCatBtn = document.getElementById('summonCatBtn');

  const strayCatVisitor = document.getElementById('strayCatVisitor');
  const strayCatBtn = document.getElementById('strayCatBtn');
  const strayCatSvgHost = document.getElementById('strayCatSvgHost');
  const catSpeechBubble = document.getElementById('catSpeechBubble');
  const cozyToast = document.getElementById('cozyToast');

  const startPauseBtn = document.getElementById('startPauseBtn');
  const startPauseIcon = document.getElementById('startPauseIcon');
  const startPauseText = document.getElementById('startPauseText');
  const resetBtn = document.getElementById('resetBtn');
  const skipBtn = document.getElementById('skipBtn');

  const todayCountEl = document.getElementById('todayCount');
  const todayMinutesEl = document.getElementById('todayMinutes');

  // DOM References — Lo-Fi BGM Player
  const lofiPlayBtn = document.getElementById('lofiPlayBtn');
  const lofiPlayIcon = document.getElementById('lofiPlayIcon');
  const lofiPlayLabel = document.getElementById('lofiPlayLabel');
  const vinylDisc = document.getElementById('vinylDisc');
  const eqBars = document.getElementById('eqBars');
  const lofiNowPlaying = document.getElementById('lofiNowPlaying');
  const lofiTrackChips = Array.from(document.querySelectorAll('.lofi-track-chip'));
  const rainToggle = document.getElementById('rainToggle');
  const vinylToggle = document.getElementById('vinylToggle');
  const fireplaceToggle = document.getElementById('fireplaceToggle');
  const syncBgmToggle = document.getElementById('syncBgmToggle');
  const lofiVolume = document.getElementById('lofiVolume');

  // DOM References — Customizable To-Do Lists Studio
  const tasksCard = document.getElementById('tasksCard');
  const listTabsEl = document.getElementById('listTabs');
  const tasksCounter = document.getElementById('tasksCounter');
  const newListBtn = document.getElementById('newListBtn');
  const editListBtn = document.getElementById('editListBtn');
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const taskPomoEst = document.getElementById('taskPomoEst');
  const prioChips = Array.from(document.querySelectorAll('.prio-chip'));
  const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
  const clearDoneBtn = document.getElementById('clearDoneBtn');
  const taskList = document.getElementById('taskList');

  // DOM References — List Customizer Modal
  const listModal = document.getElementById('listModal');
  const listModalTitle = document.getElementById('listModalTitle');
  const closeListModalBtn = document.getElementById('closeListModalBtn');
  const listModalForm = document.getElementById('listModalForm');
  const listNameInput = document.getElementById('listNameInput');
  const emojiOpts = Array.from(document.querySelectorAll('.emoji-opt'));
  const colorSwatches = Array.from(document.querySelectorAll('.color-swatch'));
  const deleteListBtn = document.getElementById('deleteListBtn');
  const saveListBtn = document.getElementById('saveListBtn');

  // DOM References — Cozy Corner Side Panel
  const sidebarToggle = document.getElementById('sidebarToggle');
  const cozySidebar = document.getElementById('cozySidebar');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const closeSidebarBtn = document.getElementById('closeSidebarBtn');
  const sidebarTabs = Array.from(document.querySelectorAll('.sidebar-tab'));
  const panelFocusTips = document.getElementById('panelFocusTips');
  const panelDailyQuotes = document.getElementById('panelDailyQuotes');
  const quoteSpotlight = document.getElementById('quoteSpotlight');
  const quoteTagEl = document.getElementById('quoteTag');
  const quoteIndexEl = document.getElementById('quoteIndex');
  const quoteTextEl = document.getElementById('quoteText');
  const quoteAuthorEl = document.getElementById('quoteAuthor');
  const nextQuoteBtn = document.getElementById('nextQuoteBtn');
  const copyQuoteBtn = document.getElementById('copyQuoteBtn');
  const dailyMantraEl = document.getElementById('dailyMantra');

  const starsLayer = document.getElementById('starsLayer');
  const confettiCanvas = document.getElementById('confettiCanvas');

  // Ring math (r = 112)
  const RING_RADIUS = 112;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;

  // App State
  let settings = loadSettings();
  let soundEnabled = loadSoundPref();
  let stats = loadStats();
  let lofiPrefs = loadLofiPrefs();
  let wardrobeState = loadWardrobeState();
  let catAlbum = loadCatAlbum();
  let lists = loadLists();
  let activeListId = loadActiveListId();
  let pinnedTaskRef = loadPinnedTaskRef(); // { listId, taskId } | null
  let pinnedCustomFocus = null; // string | null (used by Planner "Focus Now")
  let selectedPriority = 'chill';
  let activeFilter = 'all';

  // Active stray cat visitor state
  let activeVisitorCat = null;
  let visitorFed = false;
  let visitorLeaveTimer = null;
  let toastTimer = null;

  // Vibe (Cozy Solitude vs Holiday vs Purple Sector), Snow, Style, Guide & Scratchpad state
  const savedVibeRaw = localStorage.getItem(STORAGE_KEYS.vibe);
  let currentVibe = ['cozy', 'holiday', 'purple-sector'].includes(savedVibeRaw) ? savedVibeRaw : 'cozy';
  let snowEnabled = localStorage.getItem(STORAGE_KEYS.snow) === 'true';
  let holidayStyle = loadHolidayStyle();
  let focusPrefs = loadFocusPrefs();
  let focusHeatmap = loadFocusHeatmap();
  let wakeLockSentinel = null;
  let isZenMode = false;
  let guideStep = 0;
  let streakState = loadStreakState();
  let lastInfodumpIdx = -1;
  let isScratchpadOpen = false;
  let activeBunnyTag = '📖 Story Twist';
  let caughtBunnies = loadCaughtBunnies();
  let scratchSaveTimer = null;

  // Custom Name, Break Roulette, PiP & PWA state
  let userProfile = loadUserProfile();
  let wheelRotation = 0;
  let isSpinningWheel = false;
  let docPipWindow = null;
  let pipVideoStream = null;
  let deferredPwaPrompt = null;

  // List Modal edit state
  let editingListId = null;
  let modalSelectedEmoji = '🍓';
  let modalSelectedColor = 'rose';

  // Sidebar & Positivity Quotes state
  let isSidebarOpen = false;
  let activeSidebarTab = localStorage.getItem(STORAGE_KEYS.sidebarTab) === 'quotes' ? 'quotes' : 'tips';
  let currentQuoteIdx = getDailySeedIndex(POSITIVITY_QUOTES.length);
  let quoteShuffleTimeout = null;
  let copyFeedbackTimeout = null;

  // Timer State
  let currentMode = 'focus';
  let totalSeconds = settings.focus * 60;
  let remainingSeconds = totalSeconds;
  let isRunning = false;
  let endTimestamp = null;
  let tickInterval = null;
  let completedInCycle = stats.count % 4;
  let bubbleInterval = null;
  let celebrateTimeout = null;

  // ============================================================
  // Theme (Light / Dark Mode)
  // ============================================================
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light';
    applyTheme(initial, false);
  }

  function applyTheme(theme, persist = true) {
    const isDark = theme === 'dark';
    htmlEl.setAttribute('data-theme', isDark ? 'dark' : 'light');
    themeToggle.setAttribute('aria-checked', String(isDark));
    themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    if (persist) {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    }
  }

  function toggleTheme() {
    const current = htmlEl.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    playSoftClick(next === 'dark' ? 520 : 680);
  }

  function generateStars() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 42; i++) {
      const star = document.createElement('span');
      star.className = 'bg-star';
      const size = (Math.random() * 2.6 + 1.4).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.setProperty('--dur', `${(Math.random() * 3 + 2.2).toFixed(2)}s`);
      star.style.animationDelay = `${(Math.random() * 4).toFixed(2)}s`;
      frag.appendChild(star);
    }
    starsLayer.appendChild(frag);
  }

  // ============================================================
  // Web Audio Kawaii Music-Box Chimes
  // ============================================================
  let audioCtx = null;

  function ensureAudioCtx() {
    try {
      if (!audioCtx) {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        if (AudioContextCtor) audioCtx = new AudioContextCtor();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  // Safely unlock chime AudioContext on first mobile touch/tap
  const unlockMainAudioOnGesture = () => {
    if (audioCtx && audioCtx.state === 'suspended') {
      try {
        audioCtx.resume().catch(() => {});
      } catch {
        // ignore
      }
    }
  };
  window.addEventListener('touchstart', unlockMainAudioOnGesture, { passive: true });
  window.addEventListener('pointerdown', unlockMainAudioOnGesture, { passive: true });

  function playSoftClick(freq = 600) {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playCompletionChime(overrideStyle) {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const style = VALID_CHIMES.includes(overrideStyle)
      ? overrideStyle
      : (VALID_CHIMES.includes(settings.chimeStyle) ? settings.chimeStyle : 'music-box');
    const now = ctx.currentTime;

    if (style === 'wind-chime') {
      // Soft glassy pentatonic wind chime with airy shimmer
      const notes = [880, 1046.5, 1318.5, 1567.98, 1760];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const over = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        over.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        over.frequency.setValueAtTime(freq * 2.01, start);

        gain.gain.setValueAtTime(0.0005, start);
        gain.gain.linearRampToValueAtTime(0.065, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.05);

        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.18, start);

        osc.connect(gain);
        over.connect(overGain);
        overGain.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        over.start(start);
        osc.stop(start + 1.08);
        over.stop(start + 1.08);
      });
      return;
    }

    if (style === 'kitty-purr') {
      // Cozy rising kitty meow-chirp triad + soft warm purr flutter
      const chirps = [
        { f1: 620, f2: 880, delay: 0, dur: 0.22 },
        { f1: 740, f2: 1046.5, delay: 0.16, dur: 0.24 },
        { f1: 880, f2: 1174.66, delay: 0.32, dur: 0.34 },
      ];
      chirps.forEach((c) => {
        const t = now + c.delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(c.f1, t);
        osc.frequency.exponentialRampToValueAtTime(c.f2, t + c.dur * 0.65);
        gain.gain.setValueAtTime(0.0005, t);
        gain.gain.linearRampToValueAtTime(0.085, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + c.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + c.dur + 0.02);
      });

      // Gentle soft purr shimmer underneath
      const purr = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const purrGain = ctx.createGain();
      purr.type = 'triangle';
      purr.frequency.setValueAtTime(145, now + 0.18);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, now + 0.18);
      lfoGain.gain.setValueAtTime(0.022, now + 0.18);
      purrGain.gain.setValueAtTime(0.0005, now + 0.18);
      purrGain.gain.linearRampToValueAtTime(0.04, now + 0.26);
      purrGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      lfo.connect(lfoGain);
      lfoGain.connect(purrGain.gain);
      purr.connect(purrGain);
      purrGain.connect(ctx.destination);
      purr.start(now + 0.18);
      lfo.start(now + 0.18);
      purr.stop(now + 0.88);
      lfo.stop(now + 0.88);
      return;
    }

    if (style === 'classic-bell') {
      // Warm resonant classic desk bell strike (2 gentle rings)
      [0, 0.42].forEach((offset, idx) => {
        const t = now + offset;
        const base = idx === 0 ? 587.33 : 880;
        [1, 2.0, 3.01].forEach((mult, hi) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * mult, t);
          const amp = hi === 0 ? 0.1 : hi === 1 ? 0.038 : 0.016;
          const decay = hi === 0 ? 0.95 : 0.45;
          gain.gain.setValueAtTime(0.0005, t);
          gain.gain.linearRampToValueAtTime(amp, t + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + decay + 0.03);
        });
      });
      return;
    }

    // Default: Kawaii Music Box (sparkling Cmaj7 arpeggio)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.72);
    });
  }

  // ============================================================
  // Cozy Lo-Fi BGM Controller
  // ============================================================
  const lofi = window.MochiLofi;

  function loadLofiPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.lofi) || '{}');
      let trackId = raw.trackId;
      if (trackId === 'matcha') trackId = 'coffee';
      return {
        trackId: ['strawberry', 'coffee', 'cocoa', 'midnight'].includes(trackId) ? trackId : 'strawberry',
        volume: typeof raw.volume === 'number' ? Math.min(1, Math.max(0, raw.volume)) : 0.55,
        rainOn: raw.rainOn !== undefined ? Boolean(raw.rainOn) : true,
        vinylOn: raw.vinylOn !== undefined ? Boolean(raw.vinylOn) : true,
        fireplaceOn: Boolean(raw.fireplaceOn),
        syncFocus: Boolean(raw.syncFocus),
      };
    } catch {
      return {
        trackId: 'strawberry',
        volume: 0.55,
        rainOn: true,
        vinylOn: true,
        fireplaceOn: false,
        syncFocus: false,
      };
    }
  }

  function saveLofiPrefs() {
    localStorage.setItem(STORAGE_KEYS.lofi, JSON.stringify(lofiPrefs));
  }

  function initLofiUI() {
    if (!lofi) return;
    lofi.setTrack(lofiPrefs.trackId);
    lofi.setVolume(lofiPrefs.volume);
    lofi.setMuted(!soundEnabled);
    lofi.setRain(lofiPrefs.rainOn);
    lofi.setVinyl(lofiPrefs.vinylOn);
    lofi.setFireplace(lofiPrefs.fireplaceOn);

    lofiVolume.value = String(Math.round(lofiPrefs.volume * 100));
    syncLofiUI();
  }

  function syncLofiUI() {
    if (!lofi) return;
    const playing = lofi.isPlaying();
    const track = lofi.getTrack();

    lofiPlayBtn.setAttribute('aria-pressed', String(playing));
    lofiPlayBtn.setAttribute('aria-label', playing ? 'Pause Lo-Fi BGM' : 'Play Lo-Fi BGM');
    lofiPlayIcon.textContent = playing ? '❚❚' : '▶';
    lofiPlayLabel.textContent = playing ? 'Chill On' : 'Play';

    vinylDisc.classList.toggle('spinning', playing);
    eqBars.classList.toggle('active', playing);
    document.body.classList.toggle('lofi-playing', playing);
    document.body.classList.toggle('coffee-vibe-active', playing && lofiPrefs.trackId === 'coffee');

    lofiNowPlaying.textContent = `${track.name} • ${track.vibe}`;

    lofiTrackChips.forEach((chip) => {
      const isSelected = chip.dataset.track === lofiPrefs.trackId;
      chip.classList.toggle('active', isSelected);
      chip.setAttribute('aria-checked', String(isSelected));
    });

    rainToggle.classList.toggle('active', lofiPrefs.rainOn);
    rainToggle.setAttribute('aria-pressed', String(lofiPrefs.rainOn));

    vinylToggle.classList.toggle('active', lofiPrefs.vinylOn);
    vinylToggle.setAttribute('aria-pressed', String(lofiPrefs.vinylOn));

    if (fireplaceToggle) {
      fireplaceToggle.classList.toggle('active', lofiPrefs.fireplaceOn);
      fireplaceToggle.setAttribute('aria-pressed', String(lofiPrefs.fireplaceOn));
    }

    syncBgmToggle.classList.toggle('active', lofiPrefs.syncFocus);
    syncBgmToggle.setAttribute('aria-pressed', String(lofiPrefs.syncFocus));

    if (zenLofiToggle && zenLofiText) {
      zenLofiToggle.classList.toggle('active', playing);
      zenLofiToggle.setAttribute('aria-pressed', String(playing));
      zenLofiText.textContent = playing ? 'Lo-Fi On' : 'Lo-Fi Off';
    }
  }

  function toggleLofiPlayback() {
    if (!lofi) return;
    lofi.toggle();
    syncLofiUI();
  }

  // ============================================================
  // Persistence Helpers (Settings, Stats, Custom Lists)
  // ============================================================
  function clampInt(val, min, max, fallback) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function loadSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
      return {
        focus: clampInt(raw.focus, 1, 120, DEFAULT_SETTINGS.focus),
        short: clampInt(raw.short, 1, 60, DEFAULT_SETTINGS.short),
        long: clampInt(raw.long, 1, 90, DEFAULT_SETTINGS.long),
        autoStart: Boolean(raw.autoStart),
        chimeStyle: VALID_CHIMES.includes(raw.chimeStyle) ? raw.chimeStyle : DEFAULT_SETTINGS.chimeStyle,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }

  function loadSoundPref() {
    const saved = localStorage.getItem(STORAGE_KEYS.sound);
    return saved === null ? true : saved === 'true';
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadStats() {
    const today = getTodayKey();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.stats) || '{}');
      if (raw.date === today) {
        return { date: today, count: Number(raw.count) || 0, minutes: Number(raw.minutes) || 0 };
      }
    } catch {
      // ignore
    }
    return { date: today, count: 0, minutes: 0 };
  }

  function saveStats() {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  }

  // ============================================================
  // Pastel Focus Heatmap (Daily Completed Focus Pomos, 12 Weeks)
  // ============================================================
  function dateKeyFor(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadFocusHeatmap() {
    let map = {};
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.focusHeatmap) || '{}');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        Object.keys(raw).forEach((k) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
            const n = Math.max(0, Math.round(Number(raw[k]) || 0));
            if (n > 0) map[k] = n;
          }
        });
      }
    } catch {
      map = {};
    }

    // Seed today's date from existing today stats so existing progress displays immediately
    const today = getTodayKey();
    if (stats && stats.date === today && stats.count > 0) {
      map[today] = Math.max(map[today] || 0, stats.count);
      localStorage.setItem(STORAGE_KEYS.focusHeatmap, JSON.stringify(map));
    }
    return map;
  }

  function saveFocusHeatmap() {
    localStorage.setItem(STORAGE_KEYS.focusHeatmap, JSON.stringify(focusHeatmap));
  }

  function recordFocusHeatmapToday() {
    const today = getTodayKey();
    focusHeatmap[today] = Math.max((focusHeatmap[today] || 0) + 1, stats.count);
    saveFocusHeatmap();
    renderFocusHeatmap();
  }

  function heatmapLevelFor(count) {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 5) return 3;
    return 4;
  }

  function formatHeatmapDate(d) {
    try {
      return d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateKeyFor(d);
    }
  }

  function renderFocusHeatmap() {
    if (!focusHeatmapGrid || !heatmapMonths) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = dateKeyFor(today);

    // Build 12 full columns ending with the week containing Today (Sun -> Sat)
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

    const start = new Date(endOfWeek);
    start.setDate(endOfWeek.getDate() - (12 * 7 - 1));

    const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    heatmapMonths.innerHTML = '';
    focusHeatmapGrid.innerHTML = '';

    let totalLast12Weeks = 0;
    let lastMonthShown = -1;

    for (let col = 0; col < 12; col++) {
      const colDate = new Date(start);
      colDate.setDate(start.getDate() + col * 7);
      const mSpan = document.createElement('span');
      const mIdx = colDate.getMonth();
      if (mIdx !== lastMonthShown) {
        mSpan.textContent = monthShort[mIdx];
        lastMonthShown = mIdx;
      }
      heatmapMonths.appendChild(mSpan);
    }

    const frag = document.createDocumentFragment();
    for (let col = 0; col < 12; col++) {
      const colEl = document.createElement('div');
      colEl.className = 'heatmap-col';

      for (let row = 0; row < 7; row++) {
        const cellDate = new Date(start);
        cellDate.setDate(start.getDate() + col * 7 + row);
        const key = dateKeyFor(cellDate);
        const isFuture = cellDate > today;
        const count = isFuture ? 0 : (focusHeatmap[key] || 0);
        if (!isFuture) totalLast12Weeks += count;

        const level = isFuture ? 0 : heatmapLevelFor(count);
        const labelDate = formatHeatmapDate(cellDate);
        const desc = isFuture
          ? `${labelDate} — Upcoming`
          : count === 0
            ? `${labelDate} — No focus pomos`
            : `${labelDate} — ${count} focus ${count === 1 ? 'pomo' : 'pomos'} 🍅`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `hm-cell${isFuture ? ' future' : ''}${key === todayKey ? ' today' : ''}`;
        btn.dataset.level = String(level);
        btn.dataset.date = key;
        btn.dataset.count = String(count);
        btn.title = desc;
        btn.setAttribute('aria-label', desc);

        const showDetail = () => {
          if (heatmapHoverDetail) heatmapHoverDetail.textContent = desc;
        };
        btn.addEventListener('mouseenter', showDetail);
        btn.addEventListener('focus', showDetail);
        btn.addEventListener('click', () => {
          showDetail();
          playSoftClick(660);
        });

        colEl.appendChild(btn);
      }
      frag.appendChild(colEl);
    }

    focusHeatmapGrid.appendChild(frag);
    if (heatmapTotalBadge) {
      const todayCount = focusHeatmap[todayKey] || 0;
      heatmapTotalBadge.textContent = `${totalLast12Weeks} ${totalLast12Weeks === 1 ? 'pomo' : 'pomos'} • Today: ${todayCount}`;
    }
  }

  function createDefaultLists() {
    // Migrate legacy single-list tasks if present
    let legacyItems = [];
    try {
      const legacy = JSON.parse(localStorage.getItem(STORAGE_KEYS.legacyTasks) || 'null');
      if (Array.isArray(legacy) && legacy.length > 0) {
        legacyItems = legacy.map((t) => ({
          id: t.id || `t-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          text: String(t.text || ''),
          done: Boolean(t.done),
          priority: 'chill',
          estPomos: 1,
          donePomos: 0,
        }));
      }
    } catch {
      // ignore
    }

    return [
      {
        id: 'list-study',
        name: 'Study & Focus',
        emoji: '🍓',
        color: 'rose',
        tasks:
          legacyItems.length > 0
            ? legacyItems
            : [
                { id: 't-1', text: 'Complete 1 cozy focus sprint 🍓', done: false, priority: 'urgent', estPomos: 1, donePomos: 0 },
                { id: 't-2', text: 'Review notes with lo-fi beats 🎧', done: false, priority: 'soon', estPomos: 2, donePomos: 0 },
              ],
      },
      {
        id: 'list-selfcare',
        name: 'Self-Care',
        emoji: '☁️',
        color: 'matcha',
        tasks: [
          { id: 't-3', text: 'Sip iced black coffee or water 🧊☕', done: false, priority: 'chill', estPomos: 1, donePomos: 0 },
          { id: 't-4', text: 'Stretch shoulders & rest eyes 🌿', done: false, priority: 'chill', estPomos: 1, donePomos: 0 },
        ],
      },
      {
        id: 'list-daily',
        name: 'Daily Cute Goals',
        emoji: '🎀',
        color: 'lavender',
        tasks: [
          { id: 't-5', text: 'Tidy desk for cozy vibes ✨', done: false, priority: 'soon', estPomos: 1, donePomos: 0 },
        ],
      },
    ];
  }

  function loadLists() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.lists) || 'null');
      if (Array.isArray(raw) && raw.length > 0) return raw;
    } catch {
      // ignore
    }
    return createDefaultLists();
  }

  function saveLists() {
    localStorage.setItem(STORAGE_KEYS.lists, JSON.stringify(lists));
  }

  function loadActiveListId() {
    const saved = localStorage.getItem(STORAGE_KEYS.activeListId);
    if (saved && lists.some((l) => l.id === saved)) return saved;
    return lists[0].id;
  }

  function saveActiveListId() {
    localStorage.setItem(STORAGE_KEYS.activeListId, activeListId);
  }

  function loadPinnedTaskRef() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.pinnedTask) || 'null');
      if (raw && raw.listId && raw.taskId) return raw;
    } catch {
      // ignore
    }
    return null;
  }

  function savePinnedTaskRef() {
    if (pinnedTaskRef) {
      localStorage.setItem(STORAGE_KEYS.pinnedTask, JSON.stringify(pinnedTaskRef));
    } else {
      localStorage.removeItem(STORAGE_KEYS.pinnedTask);
    }
  }

  function getActiveList() {
    return lists.find((l) => l.id === activeListId) || lists[0];
  }

  function findPinnedTask() {
    if (!pinnedTaskRef) return null;
    const list = lists.find((l) => l.id === pinnedTaskRef.listId);
    if (!list) return null;
    const task = list.tasks.find((t) => t.id === pinnedTaskRef.taskId);
    return task ? { list, task } : null;
  }

  // ============================================================
  // Timer Core
  // ============================================================
  function formatTime(secs) {
    const safe = Math.max(0, Math.ceil(secs));
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateDisplay() {
    const formatted = formatTime(remainingSeconds);
    timeDisplay.textContent = formatted;

    const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;
    const clamped = Math.min(1, Math.max(0, progress));
    const offset = RING_CIRCUMFERENCE * (1 - clamped);
    ringProgress.style.strokeDashoffset = `${offset}`;
    ringOrbWrap.style.transform = `rotate(${(clamped * 360).toFixed(2)}deg)`;

    const meta = MODE_META[currentMode];
    document.title = isRunning
      ? `${formatted} • ${meta.label} | Mochi Pomo`
      : `Mochi Pomo — Cute Pomodoro Timer`;

    cycleDots.forEach((dot, idx) => {
      dot.classList.remove('done', 'current');
      if (idx < completedInCycle) dot.classList.add('done');
      else if (idx === completedInCycle && currentMode === 'focus') dot.classList.add('current');
    });

    todayCountEl.textContent = String(stats.count);
    todayMinutesEl.textContent = String(stats.minutes);

    syncMiniTimerOutputs(formatted, clamped);
  }

  function updateControlsUI() {
    const meta = MODE_META[currentMode];
    if (isRunning) {
      startPauseIcon.textContent = '❚❚';
      startPauseText.textContent = 'Pause';
    } else {
      startPauseIcon.textContent = '▶';
      const isFresh = remainingSeconds === totalSeconds;
      startPauseText.textContent = isFresh ? meta.startText : meta.resumeText;
    }
  }

  function setMascotState(state, message) {
    mascotStage.setAttribute('data-state', state);
    if (message) mascotBubble.textContent = message;
  }

  function startBubbleRotation() {
    clearInterval(bubbleInterval);
    const lines = MODE_META[currentMode].runningBubbles;
    let idx = 0;
    mascotBubble.textContent = formatNamedBubble(lines[0]);
    bubbleInterval = setInterval(() => {
      idx = (idx + 1) % lines.length;
      mascotBubble.textContent = formatNamedBubble(lines[idx]);
    }, 9000);
  }

  function stopBubbleRotation() {
    clearInterval(bubbleInterval);
    bubbleInterval = null;
  }

  function switchMode(mode, { autoStart = false, playClick = true } = {}) {
    stopTimer(false);
    clearTimeout(celebrateTimeout);
    currentMode = mode;
    htmlEl.setAttribute('data-mode', mode);

    modeTabs.forEach((tab) => {
      const active = tab.dataset.mode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    totalSeconds = settings[mode] * 60;
    remainingSeconds = totalSeconds;

    const meta = MODE_META[mode];
    modeLabel.textContent =
      currentVibe === 'purple-sector' && mode === 'focus' ? 'Purple Sector Sprint' : meta.label;
    statusGreeting.textContent = buildGreeting(mode);

    setMascotState(mode === 'focus' ? 'idle' : 'break', formatNamedBubble(meta.idleBubble));

    // Pop up an Infodump Break Card whenever a break starts/loads!
    if (mode === 'short' || mode === 'long') {
      showBreakInfodump(true);
      // Auto-exit Zen Mode gently when a Break starts if Auto-Zen is enabled
      if (focusPrefs.autoZen && isZenMode) {
        setZenMode(false, false);
      }
    } else {
      hideBreakInfodump();
    }

    syncTelemetryUI();
    updateControlsUI();
    updateDisplay();

    if (playClick) playSoftClick(640);
    if (autoStart) startTimer();
  }

  function startTimer() {
    if (isRunning) return;
    if (remainingSeconds <= 0) remainingSeconds = totalSeconds;

    isRunning = true;
    endTimestamp = Date.now() + remainingSeconds * 1000;
    clearTimeout(celebrateTimeout);

    setMascotState(currentMode === 'focus' ? 'focusing' : 'break');
    if (currentMode === 'focus') {
      startBubbleRotation();
    } else {
      showBreakInfodump(false);
    }
    syncTelemetryUI();
    updateControlsUI();
    playSoftClick(740);

    // Optional Sync Focus with Lo-Fi BGM
    if (lofiPrefs.syncFocus && lofi) {
      if (currentMode === 'focus' && !lofi.isPlaying()) {
        lofi.play();
        syncLofiUI();
      }
    }

    // Optional Auto-Zen on Focus Start
    if (focusPrefs.autoZen && currentMode === 'focus' && !isZenMode) {
      setZenMode(true, false);
    }

    // Mobile Screen Wake Lock (keeps phone/tablet screen awake while running)
    requestWakeLock();

    tickInterval = setInterval(() => {
      const msLeft = endTimestamp - Date.now();
      remainingSeconds = Math.max(0, msLeft / 1000);
      updateDisplay();

      if (remainingSeconds <= 0) handleSessionComplete();
    }, 200);
  }

  function stopTimer(showPausedState = true) {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(tickInterval);
    tickInterval = null;
    stopBubbleRotation();
    releaseWakeLock();

    if (endTimestamp) {
      remainingSeconds = Math.max(0, (endTimestamp - Date.now()) / 1000);
      endTimestamp = null;
    }

    if (lofiPrefs.syncFocus && lofi && lofi.isPlaying()) {
      lofi.pause();
      syncLofiUI();
    }

    if (showPausedState) {
      const n = getDisplayName();
      setMascotState('paused', n ? `Paused — take your time, ${n} 🐾` : 'Paused — take your time 🐾');
      playSoftClick(460);
    }

    syncTelemetryUI();
    updateControlsUI();
    updateDisplay();
  }

  function resetTimer() {
    const abandonedFocusLap =
      currentMode === 'focus' && remainingSeconds < totalSeconds - 10 && remainingSeconds > 0;
    stopTimer(false);
    clearTimeout(celebrateTimeout);
    remainingSeconds = totalSeconds;
    if (abandonedFocusLap && streakState.current > 0) {
      streakState.current = 0;
      saveStreakState();
    }
    const meta = MODE_META[currentMode];
    setMascotState(currentMode === 'focus' ? 'idle' : 'break', meta.idleBubble);
    syncTelemetryUI();
    updateControlsUI();
    updateDisplay();
    playSoftClick(520);
  }

  function handleSessionComplete() {
    stopTimer(false);
    remainingSeconds = 0;
    updateDisplay();

    playCompletionChime();
    launchConfetti();

    const meta = MODE_META[currentMode];
    setMascotState('celebrate', formatNamedBubble(meta.doneBubble));

    let nextMode = 'focus';
    if (currentMode === 'focus') {
      stats.date = getTodayKey();
      stats.count += 1;
      stats.minutes += settings.focus;
      saveStats();
      recordFocusHeatmapToday();

      // Track unbroken Purple Sector streak & Personal Best!
      streakState.current += 1;
      let isNewPB = false;
      if (streakState.current > streakState.best) {
        streakState.best = streakState.current;
        isNewPB = true;
      }
      saveStreakState();
      syncTelemetryUI();
      if (isNewPB && currentVibe === 'purple-sector') {
        showToast(`🏎️💜 NEW PURPLE SECTOR PB: ${streakState.best} unbroken laps!`);
      }

      // Track lifetime sprints & check Mochi Wardrobe unlocks
      const prevLifetime = wardrobeState.lifetimePomos;
      wardrobeState.lifetimePomos = Math.max(prevLifetime + 1, stats.count);
      saveWardrobeState();
      const newlyUnlocked = MOCHI_OUTFITS.find(
        (o) => o.reqPomos > prevLifetime && o.reqPomos <= wardrobeState.lifetimePomos
      );
      syncWardrobeUI();
      if (newlyUnlocked) {
        showToast(`👗 New outfit unlocked: ${newlyUnlocked.emoji} ${newlyUnlocked.name}!`);
      }

      // Increment completed pomos on pinned focus task if any
      const pinned = findPinnedTask();
      if (pinned) {
        pinned.task.donePomos = (pinned.task.donePomos || 0) + 1;
        saveLists();
        renderTaskStudio();
      }

      completedInCycle += 1;
      if (completedInCycle >= 4) {
        nextMode = 'long';
        // Full 4-pomo cycle finished! Summon a stray neighborhood cat visitor!
        setTimeout(() => summonStrayCat(), 900);
      } else {
        nextMode = 'short';
      }
    } else {
      if (currentMode === 'long') completedInCycle = 0;
      nextMode = 'focus';
    }

    updateDisplay();

    celebrateTimeout = setTimeout(() => {
      switchMode(nextMode, { autoStart: settings.autoStart, playClick: false });
    }, 2600);
  }

  function skipPhase() {
    if (currentMode === 'focus' && isRunning && streakState.current > 0) {
      streakState.current = 0;
      saveStreakState();
      syncTelemetryUI();
    }
    let nextMode = 'focus';
    if (currentMode === 'focus') {
      nextMode = completedInCycle >= 3 ? 'long' : 'short';
    } else if (currentMode === 'long') {
      completedInCycle = 0;
      nextMode = 'focus';
    }
    switchMode(nextMode, { autoStart: false, playClick: true });
  }

  // ============================================================
  // Sound Toggle & Timer Settings Modal
  // ============================================================
  function syncSoundUI() {
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle.title = soundEnabled ? 'Audio & chimes: On' : 'Audio & chimes: Muted';
    if (lofi && typeof lofi.setMuted === 'function') {
      lofi.setMuted(!soundEnabled);
    }
    if (zenMuteToggle && zenMuteIcon && zenMuteText) {
      zenMuteToggle.setAttribute('aria-pressed', String(soundEnabled));
      zenMuteToggle.classList.toggle('active', !soundEnabled);
      zenMuteIcon.textContent = soundEnabled ? '🔊' : '🔇';
      zenMuteText.textContent = soundEnabled ? 'Sound On' : 'Muted';
    }
  }

  function openSettings() {
    focusMinInput.value = String(settings.focus);
    shortMinInput.value = String(settings.short);
    longMinInput.value = String(settings.long);
    autoStartInput.checked = settings.autoStart;
    if (autoZenInput) autoZenInput.checked = focusPrefs.autoZen;
    if (calmModeInput) calmModeInput.checked = focusPrefs.calmMode;
    if (wakeLockInput) wakeLockInput.checked = focusPrefs.wakeLock;
    if (chimeStyleSelect) chimeStyleSelect.value = settings.chimeStyle || 'music-box';
    useCustomNameInput.checked = userProfile.enabled;
    userNameInput.value = userProfile.name;
    customNameRow.hidden = !userProfile.enabled;
    settingsModal.hidden = false;
    focusMinInput.focus();
  }

  function closeSettings() {
    settingsModal.hidden = true;
  }

  // ============================================================
  // Customizable Multi-List To-Do Studio
  // ============================================================
  function renderPinnedBanner() {
    const pinned = findPinnedTask();
    if (pinned) {
      pinnedTaskBanner.hidden = false;
      const pomoStr = `${pinned.task.donePomos || 0}/${pinned.task.estPomos || 1} 🍅`;
      pinnedTaskText.textContent = `${pinned.task.text} (${pomoStr})`;
      return;
    }
    if (pinnedCustomFocus) {
      pinnedTaskBanner.hidden = false;
      pinnedTaskText.textContent = pinnedCustomFocus;
      return;
    }
    pinnedTaskBanner.hidden = true;
  }

  function renderListTabs() {
    listTabsEl.innerHTML = '';
    lists.forEach((list) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      const isActive = list.id === activeListId;
      btn.className = `list-tab-pill${isActive ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(isActive));

      const remaining = list.tasks.filter((t) => !t.done).length;
      const emojiSpan = document.createElement('span');
      emojiSpan.textContent = list.emoji;
      const nameSpan = document.createElement('span');
      nameSpan.textContent = list.name;
      const countSpan = document.createElement('span');
      countSpan.className = 'list-tab-count';
      countSpan.textContent = String(remaining);

      btn.append(emojiSpan, nameSpan, countSpan);
      btn.addEventListener('click', () => {
        if (activeListId !== list.id) {
          activeListId = list.id;
          saveActiveListId();
          playSoftClick(640);
          renderTaskStudio();
        }
      });
      listTabsEl.appendChild(btn);
    });
  }

  function renderTaskStudio() {
    const list = getActiveList();
    if (!list) return;

    tasksCard.setAttribute('data-list-color', list.color || 'rose');
    renderListTabs();
    renderPinnedBanner();

    const total = list.tasks.length;
    const doneCount = list.tasks.filter((t) => t.done).length;
    tasksCounter.textContent = `${doneCount} / ${total} done`;

    const visibleTasks = list.tasks.filter((t) => {
      if (activeFilter === 'active') return !t.done;
      if (activeFilter === 'done') return t.done;
      return true;
    });

    taskList.innerHTML = '';

    if (visibleTasks.length === 0) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent =
        activeFilter === 'done'
          ? 'No finished tasks yet — check one off for confetti! 🎉'
          : `Your "${list.emoji} ${list.name}" list is clear! Add a cozy goal above 🌸`;
      taskList.appendChild(li);
      return;
    }

    visibleTasks.forEach((task) => {
      const realIndex = list.tasks.findIndex((t) => t.id === task.id);
      const isPinned =
        pinnedTaskRef && pinnedTaskRef.listId === list.id && pinnedTaskRef.taskId === task.id;

      const li = document.createElement('li');
      li.className = `task-item${task.done ? ' done' : ''}${isPinned ? ' pinned' : ''}`;

      // Squishy Checkbox
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'task-check';
      checkBtn.setAttribute('aria-label', task.done ? 'Mark incomplete' : 'Mark complete');
      checkBtn.textContent = task.done ? '✓' : '';
      checkBtn.addEventListener('click', () => {
        task.done = !task.done;
        saveLists();
        renderTaskStudio();
        if (task.done) {
          playSoftClick(860);
          launchConfetti(32);
        } else {
          playSoftClick(480);
        }
      });

      // Main text + badges column
      const mainDiv = document.createElement('div');
      mainDiv.className = 'task-main';

      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;
      textSpan.title = 'Double-click to edit';
      textSpan.addEventListener('dblclick', () => beginInlineEdit(mainDiv, textSpan, task));

      const badgesDiv = document.createElement('div');
      badgesDiv.className = 'task-badges';

      const prioInfo = PRIO_META[task.priority] || PRIO_META.chill;
      const prioBadge = document.createElement('span');
      prioBadge.className = `task-badge ${prioInfo.cls}`;
      prioBadge.textContent = prioInfo.label;

      const pomoBadge = document.createElement('span');
      pomoBadge.className = 'task-badge';
      pomoBadge.textContent = `🍅 ${task.donePomos || 0}/${task.estPomos || 1}`;

      badgesDiv.append(prioBadge, pomoBadge);
      mainDiv.append(textSpan, badgesDiv);

      // Action Buttons (Pin, Up, Down, Edit, Delete)
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = `task-act-btn${isPinned ? ' active' : ''}`;
      pinBtn.title = isPinned ? 'Unpin from timer' : 'Pin as active focus task';
      pinBtn.setAttribute('aria-label', pinBtn.title);
      pinBtn.textContent = '🎯';
      pinBtn.addEventListener('click', () => {
        pinnedTaskRef = isPinned ? null : { listId: list.id, taskId: task.id };
        savePinnedTaskRef();
        playSoftClick(isPinned ? 480 : 760);
        renderTaskStudio();
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-act-btn';
      editBtn.title = 'Edit task';
      editBtn.setAttribute('aria-label', 'Edit task');
      editBtn.textContent = '✏️';
      editBtn.addEventListener('click', () => beginInlineEdit(mainDiv, textSpan, task));

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'task-act-btn';
      upBtn.title = 'Move up';
      upBtn.setAttribute('aria-label', 'Move task up');
      upBtn.textContent = '↑';
      upBtn.disabled = realIndex <= 0;
      upBtn.style.opacity = realIndex <= 0 ? '0.35' : '1';
      upBtn.addEventListener('click', () => {
        if (realIndex > 0) {
          const [moved] = list.tasks.splice(realIndex, 1);
          list.tasks.splice(realIndex - 1, 0, moved);
          saveLists();
          renderTaskStudio();
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-act-btn';
      delBtn.title = 'Delete task';
      delBtn.setAttribute('aria-label', `Delete ${task.text}`);
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        list.tasks = list.tasks.filter((t) => t.id !== task.id);
        if (isPinned) {
          pinnedTaskRef = null;
          savePinnedTaskRef();
        }
        saveLists();
        playSoftClick(420);
        renderTaskStudio();
      });

      actionsDiv.append(pinBtn, editBtn, upBtn, delBtn);
      li.append(checkBtn, mainDiv, actionsDiv);
      taskList.appendChild(li);
    });
  }

  function beginInlineEdit(container, textEl, task) {
    if (container.querySelector('.task-edit-input')) return;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.maxLength = 100;
    input.value = task.text;

    let finished = false;
    const commit = () => {
      if (finished) return;
      finished = true;
      const trimmed = input.value.trim();
      if (trimmed) {
        task.text = trimmed;
        saveLists();
      }
      renderTaskStudio();
    };

    const cancel = () => {
      if (finished) return;
      finished = true;
      renderTaskStudio();
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    });
    input.addEventListener('blur', commit);

    container.replaceChild(input, textEl);
    input.focus();
    input.select();
  }

  // ============================================================
  // Create / Customize List Modal
  // ============================================================
  function syncModalPickers() {
    emojiOpts.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.emoji === modalSelectedEmoji);
    });
    colorSwatches.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color === modalSelectedColor);
    });
  }

  function openListModal(mode) {
    if (mode === 'edit') {
      const list = getActiveList();
      editingListId = list.id;
      listModalTitle.textContent = '🎨 Customize List';
      saveListBtn.textContent = 'Save List';
      listNameInput.value = list.name;
      modalSelectedEmoji = list.emoji || '🍓';
      modalSelectedColor = list.color || 'rose';
      deleteListBtn.hidden = lists.length <= 1;
    } else {
      editingListId = null;
      listModalTitle.textContent = '✨ Create Cozy List';
      saveListBtn.textContent = 'Create List';
      listNameInput.value = '';
      modalSelectedEmoji = '🌸';
      modalSelectedColor = 'rose';
      deleteListBtn.hidden = true;
    }
    syncModalPickers();
    listModal.hidden = false;
    listNameInput.focus();
  }

  function closeListModal() {
    listModal.hidden = true;
  }

  // ============================================================
  // Sleek Toggleable Side Panel (Focus Tips & Daily Quotes)
  // ============================================================
  function getDailySeedIndex(length) {
    const now = new Date();
    const daySeed = now.getFullYear() * 1000 + now.getMonth() * 32 + now.getDate();
    return daySeed % length;
  }

  function renderQuote(animate = false) {
    const quote = POSITIVITY_QUOTES[currentQuoteIdx];
    if (!quote) return;

    const applyText = () => {
      quoteTagEl.textContent = quote.tag;
      quoteIndexEl.textContent = `${currentQuoteIdx + 1} / ${POSITIVITY_QUOTES.length}`;
      quoteTextEl.textContent = quote.text;
      quoteAuthorEl.textContent = `— ${quote.author}`;
    };

    if (!animate) {
      applyText();
      return;
    }

    clearTimeout(quoteShuffleTimeout);
    quoteSpotlight.classList.add('shuffling');
    quoteShuffleTimeout = setTimeout(() => {
      applyText();
      quoteSpotlight.classList.remove('shuffling');
    }, 150);
  }

  function shuffleNextQuote() {
    if (POSITIVITY_QUOTES.length <= 1) return;
    let nextIdx = currentQuoteIdx;
    while (nextIdx === currentQuoteIdx) {
      nextIdx = Math.floor(Math.random() * POSITIVITY_QUOTES.length);
    }
    currentQuoteIdx = nextIdx;
    playSoftClick(740);
    renderQuote(true);
  }

  function setSidebarTab(tabName, playClick = true) {
    activeSidebarTab = tabName === 'quotes' ? 'quotes' : 'tips';
    localStorage.setItem(STORAGE_KEYS.sidebarTab, activeSidebarTab);

    sidebarTabs.forEach((btn) => {
      const isSelected = btn.dataset.panel === activeSidebarTab;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    const showTips = activeSidebarTab === 'tips';
    panelFocusTips.hidden = !showTips;
    panelFocusTips.classList.toggle('active', showTips);
    panelDailyQuotes.hidden = showTips;
    panelDailyQuotes.classList.toggle('active', !showTips);

    if (playClick) playSoftClick(660);
  }

  function setSidebarOpen(open, playClick = true) {
    isSidebarOpen = Boolean(open);
    if (isSidebarOpen && isScratchpadOpen && window.innerWidth < 1280) {
      setScratchpadOpen(false, false);
    }
    cozySidebar.classList.toggle('open', isSidebarOpen);
    cozySidebar.setAttribute('aria-hidden', String(!isSidebarOpen));
    sidebarToggle.setAttribute('aria-expanded', String(isSidebarOpen));

    if (isSidebarOpen) {
      sidebarBackdrop.hidden = false;
      requestAnimationFrame(() => sidebarBackdrop.classList.add('visible'));
    } else {
      sidebarBackdrop.classList.remove('visible');
      setTimeout(() => {
        if (!isSidebarOpen) sidebarBackdrop.hidden = true;
      }, 280);
    }

    if (playClick) playSoftClick(isSidebarOpen ? 700 : 500);
  }

  // ============================================================
  // Theme Vibe Switcher ("Cozy Solitude" vs "Purple Sector" 🏎️💜)
  // ============================================================
  function loadStreakState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.streak) || '{}');
      return {
        current: Math.max(0, Number(raw.current) || 0),
        best: Math.max(0, Number(raw.best) || 0),
      };
    } catch {
      return { current: 0, best: 0 };
    }
  }

  function saveStreakState() {
    localStorage.setItem(STORAGE_KEYS.streak, JSON.stringify(streakState));
  }

  function applyVibe(vibe, persist = true, playClick = false) {
    currentVibe = ['cozy', 'holiday', 'purple-sector'].includes(vibe) ? vibe : 'cozy';
    htmlEl.setAttribute('data-vibe', currentVibe);

    const isCozy = currentVibe === 'cozy';
    const isHoliday = currentVibe === 'holiday';
    const isPurple = currentVibe === 'purple-sector';

    vibeCozyBtn.classList.toggle('active', isCozy);
    vibeCozyBtn.setAttribute('aria-pressed', String(isCozy));
    if (vibeHolidayBtn) {
      vibeHolidayBtn.classList.toggle('active', isHoliday);
      vibeHolidayBtn.setAttribute('aria-pressed', String(isHoliday));
    }
    vibePurpleBtn.classList.toggle('active', isPurple);
    vibePurpleBtn.setAttribute('aria-pressed', String(isPurple));

    purpleTelemetry.hidden = !isPurple;

    // Auto-enable gentle snowfall when entering Holiday mode unless explicitly set
    if (isHoliday && playClick && localStorage.getItem(STORAGE_KEYS.snow) === null) {
      applySnow(true, true, false);
    }

    if (currentMode === 'focus') {
      modeLabel.textContent = isPurple
        ? 'Purple Sector Sprint'
        : isHoliday
          ? 'Holiday Focus'
          : MODE_META.focus.label;
      statusGreeting.textContent = buildGreeting('focus');
    }

    syncTelemetryUI();
    syncMascotVisual();
    if (persist) localStorage.setItem(STORAGE_KEYS.vibe, currentVibe);
    if (playClick) {
      playSoftClick(isPurple ? 820 : isHoliday ? 740 : 600);
      if (isPurple) {
        mascotBubble.textContent = formatNamedBubble('Purple Sector engaged! Fastest lap incoming 🏎️💜');
      } else if (isHoliday) {
        mascotBubble.textContent = formatNamedBubble('Warm cocoa & snowy holiday sprints! 🎄✨');
      } else {
        mascotBubble.textContent = formatNamedBubble(MODE_META[currentMode].idleBubble);
      }
    }
    updateDisplay();
  }

  // ============================================================
  // Falling Snowflakes, Mochi Holiday Style Wardrobe & Beginner Guide
  // ============================================================
  function generateSnowflakes() {
    if (!snowLayer || snowLayer.childElementCount > 0) return;
    const glyphs = ['❄', '✦', '•', '❄', '•'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 30; i++) {
      const el = document.createElement('span');
      el.className = 'snowflake';
      el.textContent = glyphs[i % glyphs.length];
      el.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      el.style.setProperty('--sf-size', `${(Math.random() * 9 + 9).toFixed(1)}px`);
      el.style.setProperty('--sf-dur', `${(Math.random() * 8 + 8).toFixed(2)}s`);
      el.style.setProperty('--sf-delay', `${(-Math.random() * 12).toFixed(2)}s`);
      el.style.setProperty('--sf-drift', `${((Math.random() - 0.5) * 48).toFixed(1)}px`);
      el.style.setProperty('--sf-op', `${(Math.random() * 0.45 + 0.45).toFixed(2)}`);
      frag.appendChild(el);
    }
    snowLayer.appendChild(frag);
  }

  function applySnow(enabled, persist = true, playClick = false) {
    snowEnabled = Boolean(enabled);
    if (snowEnabled) generateSnowflakes();
    if (snowLayer) snowLayer.hidden = !snowEnabled;
    if (snowToggle) snowToggle.setAttribute('aria-pressed', String(snowEnabled));
    if (persist) localStorage.setItem(STORAGE_KEYS.snow, String(snowEnabled));
    if (playClick) playSoftClick(snowEnabled ? 760 : 500);
  }

  function loadHolidayStyle() {
    const valid = ['plain', 'santa', 'reindeer', 'scarf', 'holly', 'earmuffs', 'speedster', 'crown'];
    const saved = localStorage.getItem(STORAGE_KEYS.holidayStyle);
    return valid.includes(saved) ? saved : 'plain';
  }

  function resolveMascotSprite() {
    if (mascotSpriteFailed) return null;
    // 1. Mochi Style Wardrobe accessory (non-plain)
    if (holidayStyle !== 'plain' && STYLE_SPRITE_MAP[holidayStyle]) {
      return STYLE_SPRITE_MAP[holidayStyle];
    }
    // 2. Dress to Impress equipped outfit (non-default)
    if (wardrobeState.equipped !== 'default' && OUTFIT_SPRITE_MAP[wardrobeState.equipped]) {
      return OUTFIT_SPRITE_MAP[wardrobeState.equipped];
    }
    // 3. Classic Plain / Classic Sprout always renders mochi-base.png with zero theme overrides
    return MASCOT_SPRITES.base;
  }

  function syncMascotVisual() {
    if (!mascotSpriteWrap || !mascotSpriteImg || !mascotSvg) return;
    const src = resolveMascotSprite();
    if (src) {
      if (mascotSpriteImg.getAttribute('src') !== src) {
        mascotSpriteImg.setAttribute('src', src);
      }
      mascotSpriteWrap.hidden = false;
      mascotSvg.setAttribute('hidden', '');
      mascotStage.setAttribute('data-visual', 'sprite');
    } else {
      mascotSpriteWrap.hidden = true;
      mascotSvg.removeAttribute('hidden');
      mascotStage.setAttribute('data-visual', 'svg');
    }
  }

  function applyHolidayStyle(styleId, persist = true, showQuip = false, fromStylePick = false) {
    const valid = ['plain', 'santa', 'reindeer', 'scarf', 'holly', 'earmuffs', 'speedster', 'crown'];
    holidayStyle = valid.includes(styleId) ? styleId : 'plain';
    mascotStage.setAttribute('data-holiday-style', holidayStyle);

    // Selecting any Style Wardrobe item (including Classic Plain) clears any active Dress-to-Impress outfit & Mastermind aura so the latest user pick always wins
    if (fromStylePick) {
      mascotStage.classList.remove('mastermind-active');
      if (wardrobeState.equipped !== 'default') {
        wardrobeState.equipped = 'default';
        saveWardrobeState();
        applyEquippedOutfit(false);
        syncWardrobeUI();
      }
    } else if (holidayStyle !== 'plain' && wardrobeState.equipped !== 'default') {
      wardrobeState.equipped = 'default';
      saveWardrobeState();
      applyEquippedOutfit(false);
      syncWardrobeUI();
    }

    holidayStyleChips.forEach((chip) => {
      const active = chip.dataset.hstyle === holidayStyle;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-checked', String(active));
    });

    syncMascotVisual();
    if (persist) localStorage.setItem(STORAGE_KEYS.holidayStyle, holidayStyle);
    if (showQuip && HOLIDAY_STYLE_QUIPS[holidayStyle]) {
      mascotBubble.textContent = HOLIDAY_STYLE_QUIPS[holidayStyle];
    }
  }

  function setHolidayStyleDrawerOpen(open, playClick = true) {
    const isOpen = Boolean(open);
    holidayStyleDrawer.hidden = !isOpen;
    mascotStyleBtn.setAttribute('aria-expanded', String(isOpen));
    if (playClick) playSoftClick(isOpen ? 700 : 500);
  }

  function renderGuideStep(stepIdx) {
    const total = guideStepCards.length;
    guideStep = Math.max(0, Math.min(total - 1, stepIdx));

    guideStepCards.forEach((card, i) => {
      card.hidden = i !== guideStep;
      card.classList.toggle('active', i === guideStep);
    });

    guideDots.forEach((dot, i) => {
      const active = i === guideStep;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    guideBackBtn.disabled = guideStep === 0;
    const isLast = guideStep === total - 1;
    guideNextBtn.hidden = isLast;
    guideDoneBtn.hidden = !isLast;
  }

  function openGuideModal() {
    renderGuideStep(0);
    guideModal.hidden = false;
    playSoftClick(700);
  }

  function closeGuideModal(markSeen = true) {
    guideModal.hidden = true;
    if (markSeen) localStorage.setItem(STORAGE_KEYS.guideSeen, 'true');
  }

  // ============================================================
  // Pure Focus / Zen Mode & Calm Background Preferences
  // ============================================================
  function loadFocusPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.focusPrefs) || '{}');
      return {
        autoZen: Boolean(raw.autoZen),
        calmMode: Boolean(raw.calmMode),
        wakeLock: raw.wakeLock !== undefined ? Boolean(raw.wakeLock) : true,
      };
    } catch {
      return { autoZen: false, calmMode: false, wakeLock: true };
    }
  }

  function saveFocusPrefs() {
    localStorage.setItem(STORAGE_KEYS.focusPrefs, JSON.stringify(focusPrefs));
  }

  // ============================================================
  // Mobile Screen Wake Lock (navigator.wakeLock, crash-safe)
  // ============================================================
  async function requestWakeLock() {
    if (!focusPrefs.wakeLock || !isRunning) return;
    if (document.visibilityState !== 'visible') return;
    if (wakeLockSentinel) return;
    try {
      if ('wakeLock' in navigator && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        const sentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel = sentinel;
        if (sentinel && typeof sentinel.addEventListener === 'function') {
          sentinel.addEventListener('release', () => {
            if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
          });
        }
      }
    } catch {
      wakeLockSentinel = null;
    }
  }

  function releaseWakeLock() {
    if (!wakeLockSentinel) return;
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    try {
      if (typeof sentinel.release === 'function') {
        sentinel.release().catch(() => {});
      }
    } catch {
      // ignore release errors
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isRunning && focusPrefs.wakeLock) {
      requestWakeLock();
    }
  });

  function applyCalmMode(enabled, persist = true) {
    focusPrefs.calmMode = Boolean(enabled);
    htmlEl.setAttribute('data-calm', String(focusPrefs.calmMode));
    if (calmModeInput) calmModeInput.checked = focusPrefs.calmMode;
    if (persist) saveFocusPrefs();
  }

  function setZenMode(enabled, playClick = true) {
    isZenMode = Boolean(enabled);
    htmlEl.setAttribute('data-zen', String(isZenMode));
    if (zenModeBtn) zenModeBtn.setAttribute('aria-pressed', String(isZenMode));
    if (exitZenBtn) exitZenBtn.hidden = !isZenMode;
    if (zenAudioBar) zenAudioBar.hidden = !isZenMode;

    if (isZenMode) {
      // Ensure Focus view is displayed without interrupting timer or Lo-Fi Radio
      if (window.MochiGames && window.MochiGames.getActiveView() !== 'focus') {
        window.MochiGames.switchView('focus', false);
      }
      if (isSidebarOpen) setSidebarOpen(false, false);
      if (isScratchpadOpen) setScratchpadOpen(false, false);
      if (!holidayStyleDrawer.hidden) setHolidayStyleDrawerOpen(false, false);
      if (window.MochiEasterEggs && typeof window.MochiEasterEggs.clearActiveSpawns === 'function') {
        window.MochiEasterEggs.clearActiveSpawns();
      }
    }

    syncLofiUI();
    syncSoundUI();
    if (playClick) playSoftClick(isZenMode ? 720 : 540);
  }

  function syncTelemetryUI() {
    headerStreakVal.textContent = String(streakState.current);
    headerBestStreakVal.textContent = String(streakState.best);
    teleStreak.textContent = `${streakState.current} ${streakState.current === 1 ? 'LAP' : 'LAPS'}`;
    teleBest.textContent = `${streakState.best} ${streakState.best === 1 ? 'LAP' : 'LAPS'}`;

    if (currentMode !== 'focus') {
      teleStatus.textContent = 'PIT STOP BREAK';
    } else if (isRunning) {
      teleStatus.textContent = 'PURPLE PACE ⚡';
    } else if (remainingSeconds < totalSeconds) {
      teleStatus.textContent = 'BOX BOX • PAUSED';
    } else {
      teleStatus.textContent = 'READY ON GRID';
    }
  }

  // ============================================================
  // "Infodump" Break Cards
  // ============================================================
  function pickNextInfodump() {
    let idx = lastInfodumpIdx;
    while (idx === lastInfodumpIdx) {
      idx = Math.floor(Math.random() * INFODUMP_CARDS.length);
    }
    lastInfodumpIdx = idx;
    return INFODUMP_CARDS[idx];
  }

  function showBreakInfodump(pickFresh = true) {
    if (pickFresh || lastInfodumpIdx < 0) {
      const card = pickNextInfodump();
      infodumpTag.textContent = card.tag;
      infodumpText.textContent = card.text;
    }
    mascotBubble.hidden = true;
    infodumpCard.hidden = false;
  }

  function hideBreakInfodump() {
    infodumpCard.hidden = true;
    mascotBubble.hidden = false;
  }

  // ============================================================
  // Collapsible "Plot-Bunny" Scratchpad Drawer (localStorage)
  // ============================================================
  function loadCaughtBunnies() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.caughtBunnies) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveCaughtBunnies() {
    localStorage.setItem(STORAGE_KEYS.caughtBunnies, JSON.stringify(caughtBunnies));
  }

  function updateScratchpadMeta(statusMsg) {
    const val = scratchpadText.value.trim();
    const words = val ? val.split(/\s+/).length : 0;
    scratchpadCount.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
    if (statusMsg) scratchpadStatus.textContent = statusMsg;
  }

  function renderCaughtBunnies() {
    caughtCount.textContent = String(caughtBunnies.length);
    caughtBunniesList.innerHTML = '';

    if (caughtBunnies.length === 0) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent = 'No caught plot-bunnies yet — type above & click 🐇 Catch Bunny!';
      caughtBunniesList.appendChild(li);
      return;
    }

    caughtBunnies.forEach((bunny) => {
      const li = document.createElement('li');
      li.className = 'bunny-card';

      const top = document.createElement('div');
      top.className = 'bunny-card-top';

      const tag = document.createElement('span');
      tag.className = 'bunny-card-tag';
      tag.textContent = bunny.tag;

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'task-act-btn';
      del.setAttribute('aria-label', 'Delete plot-bunny');
      del.textContent = '✕';
      del.addEventListener('click', () => {
        caughtBunnies = caughtBunnies.filter((b) => b.id !== bunny.id);
        saveCaughtBunnies();
        playSoftClick(440);
        renderCaughtBunnies();
      });

      top.append(tag, del);

      const p = document.createElement('p');
      p.className = 'bunny-card-text';
      p.textContent = bunny.text;

      li.append(top, p);
      caughtBunniesList.appendChild(li);
    });
  }

  function setScratchpadOpen(open, playClick = true) {
    isScratchpadOpen = Boolean(open);
    if (isScratchpadOpen && isSidebarOpen && window.innerWidth < 1280) {
      setSidebarOpen(false, false);
    }
    scratchpadDrawer.classList.toggle('open', isScratchpadOpen);
    scratchpadDrawer.setAttribute('aria-hidden', String(!isScratchpadOpen));
    scratchpadToggle.setAttribute('aria-expanded', String(isScratchpadOpen));

    if (isScratchpadOpen) {
      scratchpadBackdrop.hidden = false;
      requestAnimationFrame(() => scratchpadBackdrop.classList.add('visible'));
      setTimeout(() => scratchpadText.focus(), 180);
    } else {
      scratchpadBackdrop.classList.remove('visible');
      setTimeout(() => {
        if (!isScratchpadOpen) scratchpadBackdrop.hidden = true;
      }, 280);
    }

    if (playClick) playSoftClick(isScratchpadOpen ? 700 : 500);
  }

  function initScratchpad() {
    scratchpadText.value = localStorage.getItem(STORAGE_KEYS.scratchpadDraft) || '';
    updateScratchpadMeta('✓ Auto-saved');
    renderCaughtBunnies();
    setScratchpadOpen(false, false);
  }

  function initSidebar() {
    dailyMantraEl.textContent = DAILY_MANTRAS[getDailySeedIndex(DAILY_MANTRAS.length)];
    renderQuote(false);
    setSidebarTab(activeSidebarTab, false);
    setSidebarOpen(false, false);
  }

  // ============================================================
  // Toast Helper
  // ============================================================
  function showToast(message) {
    clearTimeout(toastTimer);
    cozyToast.textContent = message;
    cozyToast.hidden = false;
    toastTimer = setTimeout(() => {
      cozyToast.hidden = true;
    }, 3400);
  }

  // ============================================================
  // Mochi "Dress to Impress" Wardrobe
  // ============================================================
  function loadWardrobeState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.wardrobe) || '{}');
      const validIds = MOCHI_OUTFITS.map((o) => o.id);
      return {
        lifetimePomos: Math.max(Number(raw.lifetimePomos) || 0, stats.count || 0),
        equipped: validIds.includes(raw.equipped) ? raw.equipped : 'default',
        tryOnMode: Boolean(raw.tryOnMode),
      };
    } catch {
      return { lifetimePomos: stats.count || 0, equipped: 'default', tryOnMode: false };
    }
  }

  function saveWardrobeState() {
    localStorage.setItem(STORAGE_KEYS.wardrobe, JSON.stringify(wardrobeState));
  }

  function isOutfitUnlocked(outfit) {
    return wardrobeState.tryOnMode || wardrobeState.lifetimePomos >= outfit.reqPomos;
  }

  function applyEquippedOutfit(showQuip = false) {
    const outfit = MOCHI_OUTFITS.find((o) => o.id === wardrobeState.equipped) || MOCHI_OUTFITS[0];
    mascotStage.setAttribute('data-outfit', outfit.id);
    syncMascotVisual();
    if (showQuip) {
      mascotBubble.textContent = outfit.quip;
    }
  }

  function syncWardrobeUI() {
    const earnedCount = MOCHI_OUTFITS.filter(
      (o) => wardrobeState.lifetimePomos >= o.reqPomos
    ).length;
    wardrobeBadge.textContent = `${earnedCount}/${MOCHI_OUTFITS.length}`;
    lifetimePomosText.textContent = String(wardrobeState.lifetimePomos);
    tryOnModeInput.checked = wardrobeState.tryOnMode;

    const nextLocked = MOCHI_OUTFITS.find((o) => o.reqPomos > wardrobeState.lifetimePomos);
    wardrobeProgressText.textContent = nextLocked
      ? `Next unlock at ${nextLocked.reqPomos} sprints: ${nextLocked.emoji} ${nextLocked.name}`
      : 'All iconic fits unlocked! Mochi is a fashion legend ✨';

    renderWardrobeGrid();
  }

  function renderWardrobeGrid() {
    wardrobeGrid.innerHTML = '';
    MOCHI_OUTFITS.forEach((outfit) => {
      const unlocked = isOutfitUnlocked(outfit);
      const earned = wardrobeState.lifetimePomos >= outfit.reqPomos;
      const isEquipped = wardrobeState.equipped === outfit.id;

      const card = document.createElement('div');
      card.className = `outfit-card${isEquipped ? ' equipped' : ''}${unlocked ? '' : ' locked'}`;

      const icon = document.createElement('div');
      icon.className = 'outfit-emoji';
      const spriteSrc = OUTFIT_SPRITE_MAP[outfit.id];
      if (spriteSrc) {
        const thumb = document.createElement('img');
        thumb.className = 'outfit-sprite-thumb';
        thumb.src = spriteSrc;
        thumb.alt = outfit.name;
        thumb.decoding = 'async';
        thumb.onerror = () => {
          icon.textContent = outfit.emoji;
        };
        icon.appendChild(thumb);
      } else {
        icon.textContent = outfit.emoji;
      }

      const title = document.createElement('h3');
      title.className = 'outfit-name';
      title.textContent = outfit.name;

      const desc = document.createElement('p');
      desc.className = 'outfit-desc';
      desc.textContent = outfit.desc;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `outfit-btn${isEquipped ? ' equipped' : ''}`;

      if (isEquipped) {
        btn.textContent = '✓ Wearing';
      } else if (unlocked) {
        btn.textContent = earned ? 'Wear Outfit' : '✨ Try On';
      } else {
        btn.textContent = `🔒 ${outfit.reqPomos} ${outfit.reqPomos === 1 ? 'sprint' : 'sprints'}`;
        btn.disabled = true;
      }

      btn.addEventListener('click', () => {
        if (!unlocked) return;
        mascotStage.classList.remove('mastermind-active');
        if (holidayStyle !== 'plain') {
          applyHolidayStyle('plain', true, false, false);
        }
        wardrobeState.equipped = outfit.id;
        saveWardrobeState();
        applyEquippedOutfit(true);
        playSoftClick(780);
        launchConfetti(26);
        syncWardrobeUI();
      });

      card.append(icon, title, desc, btn);
      wardrobeGrid.appendChild(card);
    });
  }

  function openWardrobe() {
    syncWardrobeUI();
    wardrobeModal.hidden = false;
  }

  function closeWardrobe() {
    wardrobeModal.hidden = true;
  }

  // ============================================================
  // Stray Cat Desk Visitor & Mini Neighborhood Cat Album
  // ============================================================
  function loadCatAlbum() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.cats) || '{}');
      return {
        totalTuna: Number(raw.totalTuna) || 0,
        fedCounts: raw.fedCounts && typeof raw.fedCounts === 'object' ? raw.fedCounts : {},
      };
    } catch {
      return { totalTuna: 0, fedCounts: {} };
    }
  }

  function saveCatAlbum() {
    localStorage.setItem(STORAGE_KEYS.cats, JSON.stringify(catAlbum));
  }

  function renderCatSvg(cat, happy = false, width = 84) {
    const h = Math.round((width * 72) / 84);
    const foldEars = cat.pattern === 'fold';
    const earsSvg = foldEars
      ? `
        <path d="M22 30 Q20 18 32 23 Z" fill="${cat.body}" />
        <path d="M58 30 Q60 18 48 23 Z" fill="${cat.body}" />
      `
      : `
        <polygon points="21,31 24,13 36,24" fill="${cat.pattern === 'siamese' ? cat.accent : cat.body}" />
        <polygon points="24,28 26,18 33,24" fill="${cat.earInner}" />
        <polygon points="59,31 56,13 44,24" fill="${cat.pattern === 'siamese' ? cat.accent : cat.body}" />
        <polygon points="56,28 54,18 47,24" fill="${cat.earInner}" />
      `;

    let markings = '';
    if (cat.pattern === 'tabby') {
      markings = `
        <path d="M36 22 L36 28 M40 21 L40 28 M44 22 L44 28" stroke="${cat.accent}" stroke-width="2" stroke-linecap="round" />
        <path d="M18 44 Q24 44 27 47 M62 44 Q56 44 53 47" stroke="${cat.accent}" stroke-width="2" stroke-linecap="round" />
      `;
    } else if (cat.pattern === 'tuxedo') {
      markings = `
        <ellipse cx="40" cy="54" rx="12" ry="11" fill="${cat.chest}" />
        <ellipse cx="40" cy="41" rx="7" ry="4.5" fill="${cat.chest}" />
      `;
    } else if (cat.pattern === 'siamese') {
      markings = `
        <ellipse cx="40" cy="36" rx="11" ry="7.5" fill="${cat.accent}" opacity="0.88" />
      `;
    } else if (cat.pattern === 'calico') {
      markings = `
        <circle cx="27" cy="29" r="9" fill="${cat.accent}" opacity="0.9" />
        <circle cx="54" cy="49" r="9" fill="${cat.patch2}" opacity="0.85" />
      `;
    }

    const eyesSvg = happy
      ? `
        <path d="M29 35 Q33 30 37 35" stroke="${cat.pattern === 'void' || cat.pattern === 'tuxedo' ? '#ffffff' : cat.eyes}" stroke-width="2.4" stroke-linecap="round" fill="none" />
        <path d="M43 35 Q47 30 51 35" stroke="${cat.pattern === 'void' || cat.pattern === 'tuxedo' ? '#ffffff' : cat.eyes}" stroke-width="2.4" stroke-linecap="round" fill="none" />
      `
      : `
        <circle cx="33" cy="34.5" r="3" fill="${cat.eyes}" />
        <circle cx="32" cy="33.5" r="1.1" fill="#ffffff" />
        <circle cx="47" cy="34.5" r="3" fill="${cat.eyes}" />
        <circle cx="46" cy="33.5" r="1.1" fill="#ffffff" />
      `;

    const mouthColor = cat.pattern === 'void' || cat.pattern === 'siamese' ? '#ffd1dc' : '#4a2e38';

    return `
      <svg viewBox="0 0 88 72" width="${width}" height="${h}" aria-hidden="true">
        <ellipse cx="42" cy="65" rx="26" ry="5" fill="rgba(70, 45, 70, 0.16)" />
        <path class="cat-tail" d="M62 56 Q78 52 76 36 Q75 30 70 32" stroke="${cat.pattern === 'siamese' ? cat.accent : cat.body}" stroke-width="6.5" stroke-linecap="round" fill="none" />
        ${earsSvg}
        <ellipse cx="40" cy="51" rx="22" ry="15" fill="${cat.body}" />
        <ellipse cx="40" cy="34" rx="20" ry="15.5" fill="${cat.body}" />
        ${markings}
        <ellipse cx="30" cy="62" rx="6" ry="4" fill="${cat.chest}" />
        <ellipse cx="50" cy="62" rx="6" ry="4" fill="${cat.chest}" />
        <ellipse cx="26" cy="39" rx="4" ry="2.4" fill="rgba(255, 130, 165, 0.48)" />
        <ellipse cx="54" cy="39" rx="4" ry="2.4" fill="rgba(255, 130, 165, 0.48)" />
        ${eyesSvg}
        <polygon points="38.5,38 41.5,38 40,40" fill="#ff8fa8" />
        <path d="M36.5 41 Q38.3 43.2 40 41 Q41.7 43.2 43.5 41" stroke="${mouthColor}" stroke-width="1.8" stroke-linecap="round" fill="none" />
      </svg>
    `;
  }

  function playCatPurrChime() {
    if (!soundEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Cute rising kitty meow-chirp + soft chime
    [660, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  function syncCatAlbumUI() {
    const discoveredCount = NEIGHBORHOOD_CATS.filter(
      (c) => (catAlbum.fedCounts[c.id] || 0) > 0
    ).length;
    catAlbumBadge.textContent = `${discoveredCount}/${NEIGHBORHOOD_CATS.length}`;
    totalTunaText.textContent = String(catAlbum.totalTuna);
    catsFoundText.textContent = `${discoveredCount}/${NEIGHBORHOOD_CATS.length}`;

    catAlbumGrid.innerHTML = '';
    NEIGHBORHOOD_CATS.forEach((cat) => {
      const fed = catAlbum.fedCounts[cat.id] || 0;
      const discovered = fed > 0;

      const card = document.createElement('div');
      card.className = `cat-album-card ${discovered ? 'discovered' : 'undiscovered'}`;

      const portrait = document.createElement('div');
      portrait.className = 'cat-portrait-box';
      if (cat.id === 'puff') {
        const img = document.createElement('img');
        img.className = 'cat-sprite-portrait';
        img.src = CALICO_CAT_SPRITE;
        img.alt = discovered ? `${cat.name} calico cat` : 'Undiscovered calico cat';
        img.decoding = 'async';
        img.onerror = () => {
          portrait.innerHTML = renderCatSvg(cat, discovered, 70);
        };
        portrait.appendChild(img);
      } else {
        portrait.innerHTML = renderCatSvg(cat, discovered, 70);
      }

      const name = document.createElement('h3');
      name.className = 'cat-card-name';
      name.textContent = discovered ? cat.name : '??? Stray Cat';

      const bio = document.createElement('p');
      bio.className = 'cat-card-bio';
      bio.textContent = discovered
        ? cat.bio
        : 'Finish a 4-pomo cycle (or shake the tuna can!) to meet this neighbor.';

      const pill = document.createElement('span');
      pill.className = 'cat-fed-pill';
      pill.textContent = discovered ? `🐟 Fed ${fed}×` : '🐾 Undiscovered';

      card.append(portrait, name, bio, pill);
      catAlbumGrid.appendChild(card);
    });
  }

  function summonStrayCat() {
    clearTimeout(visitorLeaveTimer);

    // Prefer undiscovered neighborhood cats first so collecting feels awesome
    const undiscovered = NEIGHBORHOOD_CATS.filter((c) => !(catAlbum.fedCounts[c.id] > 0));
    const pool = undiscovered.length > 0 ? undiscovered : NEIGHBORHOOD_CATS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    activeVisitorCat = chosen;
    visitorFed = false;

    strayCatVisitor.classList.remove('fed', 'leaving');
    if (chosen.id === 'puff') {
      strayCatSvgHost.innerHTML = `<img class="stray-cat-sprite" src="${CALICO_CAT_SPRITE}" alt="${chosen.name} calico cat" />`;
    } else {
      strayCatSvgHost.innerHTML = renderCatSvg(chosen, false, 88);
    }
    catSpeechBubble.textContent = `${chosen.name} wandered by! Feed 🐟?`;
    strayCatBtn.setAttribute('aria-label', `Feed tuna to ${chosen.name} the neighborhood cat`);
    strayCatVisitor.hidden = false;
    playSoftClick(700);
  }

  function feedStrayCat() {
    if (!activeVisitorCat || visitorFed) return;
    visitorFed = true;

    const cat = activeVisitorCat;
    const isNew = !(catAlbum.fedCounts[cat.id] > 0);
    catAlbum.totalTuna += 1;
    catAlbum.fedCounts[cat.id] = (catAlbum.fedCounts[cat.id] || 0) + 1;
    saveCatAlbum();
    syncCatAlbumUI();

    strayCatVisitor.classList.add('fed');
    if (cat.id === 'puff') {
      strayCatSvgHost.innerHTML = `<img class="stray-cat-sprite" src="${CALICO_CAT_SPRITE}" alt="${cat.name} calico cat" />`;
    } else {
      strayCatSvgHost.innerHTML = renderCatSvg(cat, true, 88);
    }
    catSpeechBubble.textContent = `purrrr~ ${cat.name} loves tuna! 💕`;

    playCatPurrChime();
    launchConfetti(36);
    if (isNew) {
      showToast(`🐱 ${cat.name} added to your Neighborhood Cat Album!`);
    } else {
      showToast(`🐟 Fed ${cat.name} a yummy tuna treat!`);
    }

    visitorLeaveTimer = setTimeout(() => {
      strayCatVisitor.classList.add('leaving');
      setTimeout(() => {
        strayCatVisitor.hidden = true;
        strayCatVisitor.classList.remove('leaving', 'fed');
        activeVisitorCat = null;
      }, 650);
    }, 2600);
  }

  function openCatAlbum() {
    syncCatAlbumUI();
    catAlbumModal.hidden = false;
  }

  function closeCatAlbum() {
    catAlbumModal.hidden = true;
  }

  // ============================================================
  // Custom User Name Personalization
  // ============================================================
  function loadUserProfile() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.userProfile) || '{}');
      return {
        enabled: Boolean(raw.enabled),
        name: typeof raw.name === 'string' ? raw.name.trim().slice(0, 24) : '',
      };
    } catch {
      return { enabled: false, name: '' };
    }
  }

  function saveUserProfile() {
    localStorage.setItem(STORAGE_KEYS.userProfile, JSON.stringify(userProfile));
  }

  function getDisplayName() {
    return userProfile.enabled && userProfile.name.trim() ? userProfile.name.trim() : '';
  }

  function buildGreeting(mode) {
    const name = getDisplayName();
    if (currentVibe === 'purple-sector' && mode === 'focus') {
      return name ? `fastest lap, ${name}! 🏎️💜` : 'fastest lap mode 🏎️💜';
    }
    if (currentVibe === 'holiday' && mode === 'focus') {
      return name ? `cozy holiday focus, ${name} 🎄` : 'cozy holiday focus 🎄✨';
    }
    if (mode === 'short') return name ? `gentle breather, ${name}~` : MODE_META.short.greeting;
    if (mode === 'long') return name ? `cozy recharge, ${name}~` : MODE_META.long.greeting;
    return name ? `ready to cozy-focus, ${name}?` : MODE_META.focus.greeting;
  }

  function formatNamedBubble(baseMsg) {
    const name = getDisplayName();
    if (!name) return baseMsg;
    if (baseMsg.startsWith("Let's do a cozy sprint!")) return `Let's do a cozy sprint, ${name}! ✨`;
    if (baseMsg.startsWith('You got this!')) return `You got this, ${name}! Tiny steps ✨`;
    if (baseMsg.startsWith('Yay!')) return `Yay, ${name}! Focus sprint complete! 🎉`;
    if (baseMsg.startsWith('Purple Sector engaged!')) return `Purple Sector engaged, ${name}! 🏎️💜`;
    return `${name}, ${baseMsg.charAt(0).toLowerCase()}${baseMsg.slice(1)}`;
  }

  // ============================================================
  // 5-Minute Break Roulette Wheel 🎡
  // ============================================================
  function buildRouletteWheel() {
    const n = ROULETTE_SLICES.length;
    const cx = 130;
    const cy = 130;
    const r = 122;
    const sliceDeg = 360 / n;
    let svgContent = '';

    ROULETTE_SLICES.forEach((slice, i) => {
      const startDeg = i * sliceDeg - 90;
      const endDeg = startDeg + sliceDeg;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;

      const x1 = (cx + r * Math.cos(startRad)).toFixed(2);
      const y1 = (cy + r * Math.sin(startRad)).toFixed(2);
      const x2 = (cx + r * Math.cos(endRad)).toFixed(2);
      const y2 = (cy + r * Math.sin(endRad)).toFixed(2);

      const midRad = (((startDeg + endDeg) / 2) * Math.PI) / 180;
      const emojiX = (cx + r * 0.72 * Math.cos(midRad)).toFixed(2);
      const emojiY = (cy + r * 0.72 * Math.sin(midRad)).toFixed(2);
      const textDeg = (startDeg + endDeg) / 2 + 90;
      const labelX = (cx + r * 0.45 * Math.cos(midRad)).toFixed(2);
      const labelY = (cy + r * 0.45 * Math.sin(midRad)).toFixed(2);

      svgContent += `
        <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z"
              fill="${slice.color}" stroke="#ffffff" stroke-width="2.2" />
        <text x="${emojiX}" y="${emojiY}" text-anchor="middle" dominant-baseline="central"
              font-size="18" transform="rotate(${textDeg.toFixed(1)} ${emojiX} ${emojiY})">${slice.emoji}</text>
        <text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="central"
              font-family="Fredoka, sans-serif" font-size="8.6" font-weight="600" fill="#443140"
              transform="rotate(${textDeg.toFixed(1)} ${labelX} ${labelY})">${slice.short}</text>
      `;
    });

    svgContent += `
      <circle cx="${cx}" cy="${cy}" r="22" fill="#ffffff" stroke="#ff7792" stroke-width="3.5" />
      <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="16">🍓</text>
    `;
    rouletteWheelSvg.innerHTML = svgContent;
  }

  function openRouletteModal() {
    rouletteModal.hidden = false;
  }

  function closeRouletteModal() {
    rouletteModal.hidden = true;
  }

  function spinBreakRoulette() {
    if (isSpinningWheel) return;
    isSpinningWheel = true;
    spinWheelBtn.disabled = true;
    rouletteResultBox.classList.remove('landed');
    rouletteResultEmoji.textContent = '🎡';
    rouletteResultText.textContent = 'Spinning for a cozy reset...';
    playSoftClick(700);

    const n = ROULETTE_SLICES.length;
    const sliceDeg = 360 / n;
    const targetIdx = Math.floor(Math.random() * n);

    // Slice center sits at (targetIdx + 0.5) * sliceDeg clockwise from top (12 o'clock).
    // Rotating the wheel by (360 - center) aligns that wedge cleanly under the top pointer!
    const targetMod = (360 - (targetIdx + 0.5) * sliceDeg + 360) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    wheelRotation += 5 * 360 + delta;

    rouletteWheelWrap.style.transform = `rotate(${wheelRotation}deg)`;

    setTimeout(() => {
      const winner = ROULETTE_SLICES[targetIdx];
      const name = getDisplayName();
      rouletteResultEmoji.textContent = winner.emoji;
      rouletteResultText.textContent = name
        ? `${name}'s break quest: ${winner.text}`
        : `Break quest: ${winner.text}`;
      rouletteResultBox.classList.add('landed');
      mascotBubble.textContent = `${winner.emoji} ${winner.text}`;
      playCompletionChime();
      launchConfetti(34);
      isSpinningWheel = false;
      spinWheelBtn.disabled = false;
    }, 3850);
  }

  // ============================================================
  // Floating Mini-Timer (Document PiP -> Video PiP -> Floating Dock)
  // ============================================================
  function drawPipCanvas(formattedTime, progress) {
    const ctx = pipCanvas.getContext('2d');
    if (!ctx) return;

    const isDark = htmlEl.getAttribute('data-theme') === 'dark';
    const isPurple = currentVibe === 'purple-sector';
    const isHoliday = currentVibe === 'holiday';
    const bg = isPurple
      ? isDark ? '#140b26' : '#f3e8ff'
      : isHoliday
        ? isDark ? '#12221d' : '#fff7f3'
        : isDark ? '#1e1733' : '#fff5f7';
    const textMain = isDark ? '#f8effa' : '#443140';
    const accent = isPurple
      ? '#c04bff'
      : isHoliday
        ? (isDark ? '#e85d75' : '#c93b52')
        : currentMode === 'short' ? '#4ec49f' : currentMode === 'long' ? '#9a82f5' : '#ff7792';
    const track = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(68,49,64,0.12)';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, pipCanvas.width, pipCanvas.height);

    // Header mode pill
    ctx.fillStyle = accent;
    ctx.font = 'bold 18px Fredoka, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    const modeTitle =
      isPurple && currentMode === 'focus'
        ? '🏎️ PURPLE SECTOR SPRINT'
        : currentMode === 'short'
          ? '🍵 SHORT BREAK'
          : currentMode === 'long'
            ? '🌙 LONG BREAK'
            : '🍓 MOCHI FOCUS';
    ctx.fillText(modeTitle, pipCanvas.width / 2, 42);

    // Big countdown digits
    ctx.fillStyle = textMain;
    ctx.font = 'bold 82px Fredoka, Segoe UI, sans-serif';
    ctx.fillText(formattedTime, pipCanvas.width / 2, 134);

    // Progress bar
    const barX = 44;
    const barY = 166;
    const barW = pipCanvas.width - 88;
    const barH = 12;
    ctx.fillStyle = track;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 6);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(8, barW * progress), barH, 6);
    ctx.fill();

    // Subtle status footer
    ctx.fillStyle = isDark ? '#c1b4d8' : '#836b7d';
    ctx.font = '600 14px Nunito, Segoe UI, sans-serif';
    ctx.fillText(isRunning ? 'Running • Stay Cozy ✨' : 'Paused • Mochi Pomo', pipCanvas.width / 2, 202);
  }

  function syncMiniTimerOutputs(formattedTime, progress) {
    const pct = `${(progress * 100).toFixed(1)}%`;
    const modeBadge =
      currentVibe === 'purple-sector' && currentMode === 'focus'
        ? '🏎️ Purple Sector'
        : currentMode === 'short'
          ? '🍵 Short Break'
          : currentMode === 'long'
            ? '🌙 Long Break'
            : '🍓 Focus';

    // 1. In-page Floating Mini-Timer Dock
    if (!miniTimerDock.hidden) {
      miniDockMode.textContent = modeBadge;
      miniDockTime.textContent = formattedTime;
      miniDockFill.style.width = pct;
      miniDockStartPause.textContent = isRunning ? '❚❚ Pause' : '▶ Start';
    }

    // 1b. Top Nav Background Mini-Timer Pill (visible when playing games or checking scores)
    if (navMiniMode && navMiniTime && navMiniPlayBtn && navMiniDot) {
      navMiniMode.textContent = modeBadge;
      navMiniTime.textContent = formattedTime;
      navMiniPlayBtn.textContent = isRunning ? '❚❚' : '▶';
      navMiniDot.classList.toggle('running', isRunning);
    }

    // 2. Document Picture-in-Picture Window
    if (docPipWindow && !docPipWindow.closed) {
      const doc = docPipWindow.document;
      const tEl = doc.getElementById('dpTime');
      const mEl = doc.getElementById('dpMode');
      const fEl = doc.getElementById('dpFill');
      const bEl = doc.getElementById('dpBtn');
      if (tEl) tEl.textContent = formattedTime;
      if (mEl) mEl.textContent = modeBadge;
      if (fEl) fEl.style.width = pct;
      if (bEl) bEl.textContent = isRunning ? '❚❚ Pause' : '▶ Start';
    }

    // 3. Video PiP Canvas
    if (document.pictureInPictureElement === pipVideo) {
      drawPipCanvas(formattedTime, progress);
    }
  }

  async function toggleFloatingMiniTimer() {
    // Close active Document PiP if open
    if (docPipWindow && !docPipWindow.closed) {
      docPipWindow.close();
      docPipWindow = null;
      return;
    }

    // Exit active Video PiP if open
    if (document.pictureInPictureElement === pipVideo) {
      await document.exitPictureInPicture().catch(() => {});
      return;
    }

    // Toggle off in-page floating dock if open
    if (!miniTimerDock.hidden) {
      miniTimerDock.hidden = true;
      playSoftClick(480);
      return;
    }

    playSoftClick(740);

    // Tier 1: Interactive Document Picture-in-Picture API (Chrome/Edge desktop)
    if ('documentPictureInPicture' in window) {
      try {
        const pipWin = await window.documentPictureInPicture.requestWindow({
          width: 280,
          height: 186,
        });
        docPipWindow = pipWin;
        const isDark = htmlEl.getAttribute('data-theme') === 'dark';
        const isPurple = currentVibe === 'purple-sector';
        const accent = isPurple ? '#c04bff' : '#ff7792';
        const bg = isPurple ? (isDark ? '#140b26' : '#f3e8ff') : isDark ? '#1d1631' : '#fff5f8';
        const fg = isDark ? '#f8effa' : '#443140';

        pipWin.document.head.innerHTML = `
          <title>Mochi Pomo Mini</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }
            body { background: ${bg}; color: ${fg}; height: 100vh; display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 14px 16px; }
            #dpMode { font-size: 12px; font-weight: 800; color: ${accent}; text-transform: uppercase; letter-spacing: 0.05em; text-align: center; }
            #dpTime { font-size: 46px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; line-height: 1; }
            .bar { height: 7px; border-radius: 99px; background: rgba(130,110,145,0.2); overflow: hidden; }
            #dpFill { height: 100%; width: 0%; background: ${accent}; transition: width 0.25s ease; }
            .row { display: flex; gap: 8px; }
            button { border: none; border-radius: 99px; padding: 8px 12px; font-weight: 700; cursor: pointer; font-size: 13px; }
            #dpBtn { flex: 1; background: ${accent}; color: #fff; }
            #dpReset { background: rgba(130,110,145,0.2); color: ${fg}; }
          </style>
        `;
        pipWin.document.body.innerHTML = `
          <div id="dpMode">🍓 Focus</div>
          <div id="dpTime">25:00</div>
          <div class="bar"><div id="dpFill"></div></div>
          <div class="row">
            <button id="dpBtn" type="button">▶ Start</button>
            <button id="dpReset" type="button" title="Reset">↺</button>
          </div>
        `;
        pipWin.document.getElementById('dpBtn').addEventListener('click', () => {
          if (isRunning) stopTimer(true);
          else startTimer();
        });
        pipWin.document.getElementById('dpReset').addEventListener('click', resetTimer);
        pipWin.addEventListener('pagehide', () => {
          docPipWindow = null;
        });
        updateDisplay();
        showToast('🪟 Popped out Floating Mini-Timer!');
        return;
      } catch {
        // Fall through to Tier 2
      }
    }

    // Tier 2: Canvas-to-Video Picture-in-Picture fallback
    if (document.pictureInPictureEnabled && pipCanvas.captureStream) {
      try {
        drawPipCanvas(formatTime(remainingSeconds), 1 - remainingSeconds / Math.max(1, totalSeconds));
        if (!pipVideoStream) {
          pipVideoStream = pipCanvas.captureStream(5);
          pipVideo.srcObject = pipVideoStream;
        }
        await pipVideo.play();
        await pipVideo.requestPictureInPicture();
        showToast('🪟 Floating Mini-Timer active!');
        return;
      } catch {
        // Fall through to Tier 3
      }
    }

    // Tier 3: Sleek In-Page Floating Mini-Timer Dock fallback
    miniTimerDock.hidden = false;
    updateDisplay();
    showToast('🪟 Floating Mini-Timer docked in corner!');
  }

  // ============================================================
  // One-Click JSON Backup / Restore & Offline PWA Support
  // ============================================================
  function exportBackupJson() {
    const data = {};
    Object.values(STORAGE_KEYS).forEach((key) => {
      const val = localStorage.getItem(key);
      if (val !== null) data[key] = val;
    });

    const payload = {
      app: 'Mochi Pomo',
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mochi-pomo-backup-${getTodayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    playSoftClick(780);
    showToast('💾 Mochi Pomo JSON backup downloaded!');
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const dump = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        const allowedKeys = new Set(Object.values(STORAGE_KEYS));
        let restoredCount = 0;

        Object.keys(dump).forEach((k) => {
          if (allowedKeys.has(k) && typeof dump[k] === 'string') {
            localStorage.setItem(k, dump[k]);
            restoredCount += 1;
          }
        });

        if (restoredCount === 0) {
          showToast('⚠️ No valid Mochi Pomo backup data found in file.');
          return;
        }

        // Reload in-memory state from restored localStorage
        settings = loadSettings();
        soundEnabled = loadSoundPref();
        stats = loadStats();
        lofiPrefs = loadLofiPrefs();
        wardrobeState = loadWardrobeState();
        catAlbum = loadCatAlbum();
        lists = loadLists();
        activeListId = loadActiveListId();
        pinnedTaskRef = loadPinnedTaskRef();
        streakState = loadStreakState();
        caughtBunnies = loadCaughtBunnies();
        userProfile = loadUserProfile();
        const restoredVibe = localStorage.getItem(STORAGE_KEYS.vibe);
        currentVibe = ['cozy', 'holiday', 'purple-sector'].includes(restoredVibe) ? restoredVibe : 'cozy';
        snowEnabled = localStorage.getItem(STORAGE_KEYS.snow) === 'true';
        holidayStyle = loadHolidayStyle();
        focusPrefs = loadFocusPrefs();
        focusHeatmap = loadFocusHeatmap();

        initTheme();
        syncSoundUI();
        initLofiUI();
        initScratchpad();
        applyEquippedOutfit(false);
        applyHolidayStyle(holidayStyle, false, false);
        applySnow(snowEnabled, false, false);
        applyCalmMode(focusPrefs.calmMode, false);
        syncWardrobeUI();
        syncCatAlbumUI();
        renderTaskStudio();
        renderFocusHeatmap();
        applyVibe(currentVibe, false, false);
        switchMode(currentMode, { autoStart: false, playClick: false });
        if (window.MochiGames && typeof window.MochiGames.reloadScores === 'function') {
          window.MochiGames.reloadScores();
        }
        if (window.MochiPlanner && typeof window.MochiPlanner.reloadAll === 'function') {
          window.MochiPlanner.reloadAll();
        }
        if (window.MochiEasterEggs && typeof window.MochiEasterEggs.reloadAll === 'function') {
          window.MochiEasterEggs.reloadAll();
        }
        if (window.MochiClock && typeof window.MochiClock.reloadAll === 'function') {
          window.MochiClock.reloadAll();
        }
        closeSettings();

        playCompletionChime();
        launchConfetti(48);
        showToast(`✨ Restored ${restoredCount} saved items from backup!`);
      } catch {
        showToast('⚠️ Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function initPwaSupport() {
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
        navigator.serviceWorker
          .register('./sw.js', { scope: './' })
          .then(() => {
            if (pwaStatusBadge) pwaStatusBadge.textContent = '✓ Offline Ready';
          })
          .catch(() => {
            if (pwaStatusBadge) pwaStatusBadge.textContent = 'Local Mode';
          });
      }
    } catch {
      if (pwaStatusBadge) pwaStatusBadge.textContent = 'Local Mode';
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPwaPrompt = e;
      installPwaBtn.hidden = false;
      pwaStatusBadge.textContent = 'Installable App';
    });

    window.addEventListener('appinstalled', () => {
      deferredPwaPrompt = null;
      installPwaBtn.hidden = true;
      pwaStatusBadge.textContent = '✓ Installed App';
      showToast('🍓 Mochi Pomo installed as a desktop app!');
    });
  }

  // ============================================================
  // Pastel Confetti Celebration
  // ============================================================
  let confettiPieces = [];
  let confettiFrame = null;

  function launchConfetti(count = 70) {
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const palette = ['#ff85a2', '#ffd166', '#72dfb8', '#b59eff', '#ffa88c', '#fff0f5'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
        y: window.innerHeight * 0.36 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 10,
        vy: Math.random() * -10 - 3,
        size: Math.random() * 6 + 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }

    if (!confettiFrame) animateConfetti();
  }

  function animateConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    confettiPieces = confettiPieces.filter((p) => p.life > 0.02);
    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.985;
      p.rotation += p.vRot;
      p.life -= 0.012;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65, 3);
      ctx.fill();
      ctx.restore();
    });

    if (confettiPieces.length > 0) {
      confettiFrame = requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiFrame = null;
    }
  }

  // ============================================================
  // Event Listeners
  // ============================================================
  themeToggle.addEventListener('click', toggleTheme);

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem(STORAGE_KEYS.sound, String(soundEnabled));
    syncSoundUI();
    if (soundEnabled) playSoftClick(720);
  });

  modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.mode !== currentMode) switchMode(tab.dataset.mode);
    });
  });

  startPauseBtn.addEventListener('click', () => {
    if (isRunning) stopTimer(true);
    else startTimer();
  });

  resetBtn.addEventListener('click', resetTimer);
  skipBtn.addEventListener('click', skipPhase);

  unpinTaskBtn.addEventListener('click', () => {
    pinnedTaskRef = null;
    pinnedCustomFocus = null;
    savePinnedTaskRef();
    renderTaskStudio();
  });

  // Lo-Fi Player Events
  lofiPlayBtn.addEventListener('click', toggleLofiPlayback);

  lofiTrackChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const id = chip.dataset.track;
      lofiPrefs.trackId = id;
      saveLofiPrefs();
      if (lofi) lofi.setTrack(id);
      playSoftClick(680);
      syncLofiUI();
    });
  });

  rainToggle.addEventListener('click', () => {
    lofiPrefs.rainOn = !lofiPrefs.rainOn;
    saveLofiPrefs();
    if (lofi) lofi.setRain(lofiPrefs.rainOn);
    playSoftClick(lofiPrefs.rainOn ? 700 : 480);
    syncLofiUI();
  });

  vinylToggle.addEventListener('click', () => {
    lofiPrefs.vinylOn = !lofiPrefs.vinylOn;
    saveLofiPrefs();
    if (lofi) lofi.setVinyl(lofiPrefs.vinylOn);
    playSoftClick(lofiPrefs.vinylOn ? 700 : 480);
    syncLofiUI();
  });

  if (fireplaceToggle) {
    fireplaceToggle.addEventListener('click', () => {
      lofiPrefs.fireplaceOn = !lofiPrefs.fireplaceOn;
      saveLofiPrefs();
      if (lofi) lofi.setFireplace(lofiPrefs.fireplaceOn);
      playSoftClick(lofiPrefs.fireplaceOn ? 720 : 480);
      syncLofiUI();
    });
  }

  syncBgmToggle.addEventListener('click', () => {
    lofiPrefs.syncFocus = !lofiPrefs.syncFocus;
    saveLofiPrefs();
    playSoftClick(lofiPrefs.syncFocus ? 740 : 480);
    syncLofiUI();
  });

  lofiVolume.addEventListener('input', () => {
    lofiPrefs.volume = Number(lofiVolume.value) / 100;
    saveLofiPrefs();
    if (lofi) lofi.setVolume(lofiPrefs.volume);
  });

  // Timer Settings Modal Events
  settingsBtn.addEventListener('click', openSettings);
  closeSettingsBtn.addEventListener('click', closeSettings);
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettings();
  });

  resetDefaultsBtn.addEventListener('click', () => {
    focusMinInput.value = String(DEFAULT_SETTINGS.focus);
    shortMinInput.value = String(DEFAULT_SETTINGS.short);
    longMinInput.value = String(DEFAULT_SETTINGS.long);
    autoStartInput.checked = DEFAULT_SETTINGS.autoStart;
    if (chimeStyleSelect) chimeStyleSelect.value = DEFAULT_SETTINGS.chimeStyle;
    if (wakeLockInput) wakeLockInput.checked = true;
  });

  settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const chosenChime = chimeStyleSelect && VALID_CHIMES.includes(chimeStyleSelect.value)
      ? chimeStyleSelect.value
      : DEFAULT_SETTINGS.chimeStyle;
    settings = {
      focus: clampInt(focusMinInput.value, 1, 120, DEFAULT_SETTINGS.focus),
      short: clampInt(shortMinInput.value, 1, 60, DEFAULT_SETTINGS.short),
      long: clampInt(longMinInput.value, 1, 90, DEFAULT_SETTINGS.long),
      autoStart: autoStartInput.checked,
      chimeStyle: chosenChime,
    };
    userProfile = {
      enabled: useCustomNameInput.checked,
      name: userNameInput.value.trim().slice(0, 24),
    };
    focusPrefs = {
      autoZen: Boolean(autoZenInput && autoZenInput.checked),
      calmMode: Boolean(calmModeInput && calmModeInput.checked),
      wakeLock: wakeLockInput ? Boolean(wakeLockInput.checked) : true,
    };
    saveSettings();
    saveUserProfile();
    saveFocusPrefs();
    applyCalmMode(focusPrefs.calmMode, false);
    if (focusPrefs.wakeLock && isRunning) requestWakeLock();
    else if (!focusPrefs.wakeLock) releaseWakeLock();
    closeSettings();
    switchMode(currentMode, { autoStart: false, playClick: true });
    if (getDisplayName()) {
      showToast(`💌 Hi ${getDisplayName()}! Mochi remembers your name ✨`);
    }
  });

  if (autoZenInput) {
    autoZenInput.addEventListener('change', () => {
      focusPrefs.autoZen = autoZenInput.checked;
      saveFocusPrefs();
      playSoftClick(focusPrefs.autoZen ? 740 : 480);
    });
  }

  if (calmModeInput) {
    calmModeInput.addEventListener('change', () => {
      applyCalmMode(calmModeInput.checked, true);
      playSoftClick(focusPrefs.calmMode ? 700 : 520);
    });
  }

  if (wakeLockInput) {
    wakeLockInput.addEventListener('change', () => {
      focusPrefs.wakeLock = wakeLockInput.checked;
      saveFocusPrefs();
      if (focusPrefs.wakeLock && isRunning) requestWakeLock();
      else if (!focusPrefs.wakeLock) releaseWakeLock();
      playSoftClick(focusPrefs.wakeLock ? 740 : 480);
    });
  }

  if (chimeStyleSelect) {
    chimeStyleSelect.addEventListener('change', () => {
      if (VALID_CHIMES.includes(chimeStyleSelect.value)) {
        settings.chimeStyle = chimeStyleSelect.value;
        saveSettings();
        playSoftClick(680);
      }
    });
  }

  if (previewChimeBtn) {
    previewChimeBtn.addEventListener('click', () => {
      if (!soundEnabled) {
        showToast('🔇 Unmute sound in the top bar to preview chimes!');
        return;
      }
      const chosen = chimeStyleSelect ? chimeStyleSelect.value : settings.chimeStyle;
      playCompletionChime(chosen);
    });
  }

  if (zenModeBtn) {
    zenModeBtn.addEventListener('click', () => setZenMode(!isZenMode, true));
  }
  if (exitZenBtn) {
    exitZenBtn.addEventListener('click', () => setZenMode(false, true));
  }
  if (zenLofiToggle) {
    zenLofiToggle.addEventListener('click', toggleLofiPlayback);
  }
  if (zenMuteToggle) {
    zenMuteToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem(STORAGE_KEYS.sound, String(soundEnabled));
      syncSoundUI();
      if (soundEnabled) playSoftClick(720);
    });
  }

  useCustomNameInput.addEventListener('change', () => {
    customNameRow.hidden = !useCustomNameInput.checked;
    if (useCustomNameInput.checked) {
      userNameInput.focus();
    }
  });

  // Backup Export / Import & PWA Install Events
  exportBackupBtn.addEventListener('click', exportBackupJson);
  importBackupBtn.addEventListener('click', () => importBackupInput.click());
  importBackupInput.addEventListener('change', () => {
    const file = importBackupInput.files && importBackupInput.files[0];
    if (file) importBackupJson(file);
    importBackupInput.value = '';
  });

  installPwaBtn.addEventListener('click', async () => {
    if (!deferredPwaPrompt) return;
    deferredPwaPrompt.prompt();
    const { outcome } = await deferredPwaPrompt.userChoice;
    if (outcome === 'accepted') {
      installPwaBtn.hidden = true;
    }
    deferredPwaPrompt = null;
  });

  // Floating Mini-Timer (PiP) Events
  pipBtn.addEventListener('click', toggleFloatingMiniTimer);
  closeMiniDockBtn.addEventListener('click', () => {
    miniTimerDock.hidden = true;
    playSoftClick(480);
  });
  miniDockStartPause.addEventListener('click', () => {
    if (isRunning) stopTimer(true);
    else startTimer();
  });
  miniDockReset.addEventListener('click', resetTimer);

  // 5-Minute Break Roulette Events
  rouletteBtn.addEventListener('click', openRouletteModal);
  openRouletteFromBreakBtn.addEventListener('click', openRouletteModal);
  closeRouletteBtn.addEventListener('click', closeRouletteModal);
  rouletteModal.addEventListener('click', (e) => {
    if (e.target === rouletteModal) closeRouletteModal();
  });
  spinWheelBtn.addEventListener('click', spinBreakRoulette);

  // To-Do List Studio Events
  prioChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedPriority = chip.dataset.priority;
      prioChips.forEach((c) => c.classList.toggle('active', c === chip));
      playSoftClick(640);
    });
  });

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter;
      filterPills.forEach((p) => p.classList.toggle('active', p === pill));
      renderTaskStudio();
    });
  });

  clearDoneBtn.addEventListener('click', () => {
    const list = getActiveList();
    if (!list) return;
    const before = list.tasks.length;
    list.tasks = list.tasks.filter((t) => !t.done);
    if (list.tasks.length !== before) {
      saveLists();
      playSoftClick(480);
      renderTaskStudio();
    }
  });

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const list = getActiveList();
    const text = taskInput.value.trim();
    if (!list || !text) return;

    const estPomos = clampInt(taskPomoEst.value, 1, 12, 1);
    list.tasks.unshift({
      id: `task-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      text,
      done: false,
      priority: selectedPriority,
      estPomos,
      donePomos: 0,
    });
    saveLists();
    renderTaskStudio();
    taskInput.value = '';
    taskPomoEst.value = '1';
    playSoftClick(720);
  });

  // Custom List Modal Events
  newListBtn.addEventListener('click', () => openListModal('create'));
  editListBtn.addEventListener('click', () => openListModal('edit'));
  closeListModalBtn.addEventListener('click', closeListModal);
  listModal.addEventListener('click', (e) => {
    if (e.target === listModal) closeListModal();
  });

  emojiOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      modalSelectedEmoji = btn.dataset.emoji;
      syncModalPickers();
      playSoftClick(680);
    });
  });

  colorSwatches.forEach((btn) => {
    btn.addEventListener('click', () => {
      modalSelectedColor = btn.dataset.color;
      syncModalPickers();
      playSoftClick(680);
    });
  });

  listModalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = listNameInput.value.trim();
    if (!name) return;

    if (editingListId) {
      const target = lists.find((l) => l.id === editingListId);
      if (target) {
        target.name = name;
        target.emoji = modalSelectedEmoji;
        target.color = modalSelectedColor;
      }
    } else {
      const newList = {
        id: `list-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        name,
        emoji: modalSelectedEmoji,
        color: modalSelectedColor,
        tasks: [],
      };
      lists.push(newList);
      activeListId = newList.id;
      saveActiveListId();
    }

    saveLists();
    closeListModal();
    playSoftClick(780);
    renderTaskStudio();
  });

  deleteListBtn.addEventListener('click', () => {
    if (!editingListId || lists.length <= 1) return;
    lists = lists.filter((l) => l.id !== editingListId);
    if (pinnedTaskRef && pinnedTaskRef.listId === editingListId) {
      pinnedTaskRef = null;
      savePinnedTaskRef();
    }
    activeListId = lists[0].id;
    saveActiveListId();
    saveLists();
    closeListModal();
    playSoftClick(440);
    renderTaskStudio();
  });

  // Side Panel Events
  sidebarToggle.addEventListener('click', () => setSidebarOpen(!isSidebarOpen, true));
  closeSidebarBtn.addEventListener('click', () => setSidebarOpen(false, true));
  sidebarBackdrop.addEventListener('click', () => setSidebarOpen(false, true));

  sidebarTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.panel !== activeSidebarTab) {
        setSidebarTab(btn.dataset.panel, true);
      }
    });
  });

  nextQuoteBtn.addEventListener('click', shuffleNextQuote);

  copyQuoteBtn.addEventListener('click', () => {
    const q = POSITIVITY_QUOTES[currentQuoteIdx];
    if (!q) return;
    const textToCopy = `"${q.text}" — ${q.author}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    playSoftClick(800);
    clearTimeout(copyFeedbackTimeout);
    copyQuoteBtn.textContent = '✓ Copied!';
    copyFeedbackTimeout = setTimeout(() => {
      copyQuoteBtn.textContent = '📋 Copy';
    }, 1600);
  });

  // Wardrobe & Neighborhood Cat Album Events
  wardrobeBtn.addEventListener('click', openWardrobe);
  closeWardrobeBtn.addEventListener('click', closeWardrobe);
  wardrobeModal.addEventListener('click', (e) => {
    if (e.target === wardrobeModal) closeWardrobe();
  });

  tryOnModeInput.addEventListener('change', () => {
    wardrobeState.tryOnMode = tryOnModeInput.checked;
    // If turning off Try-On while wearing a locked outfit, fall back to Classic Sprout
    const current = MOCHI_OUTFITS.find((o) => o.id === wardrobeState.equipped);
    if (!wardrobeState.tryOnMode && current && current.reqPomos > wardrobeState.lifetimePomos) {
      wardrobeState.equipped = 'default';
      applyEquippedOutfit(false);
    }
    saveWardrobeState();
    playSoftClick(wardrobeState.tryOnMode ? 760 : 500);
    syncWardrobeUI();
  });

  catAlbumBtn.addEventListener('click', openCatAlbum);
  closeCatAlbumBtn.addEventListener('click', closeCatAlbum);
  catAlbumModal.addEventListener('click', (e) => {
    if (e.target === catAlbumModal) closeCatAlbum();
  });

  summonCatBtn.addEventListener('click', () => {
    closeCatAlbum();
    summonStrayCat();
  });

  strayCatBtn.addEventListener('click', feedStrayCat);

  // Vibe Switcher, Snow, Mochi Style Drawer, Beginner Guide & Plot-Bunny Events
  vibeCozyBtn.addEventListener('click', () => {
    if (currentVibe !== 'cozy') applyVibe('cozy', true, true);
  });
  if (vibeHolidayBtn) {
    vibeHolidayBtn.addEventListener('click', () => {
      if (currentVibe !== 'holiday') applyVibe('holiday', true, true);
    });
  }
  vibePurpleBtn.addEventListener('click', () => {
    if (currentVibe !== 'purple-sector') applyVibe('purple-sector', true, true);
  });

  if (snowToggle) {
    snowToggle.addEventListener('click', () => applySnow(!snowEnabled, true, true));
  }

  mascotStyleBtn.addEventListener('click', () => {
    setHolidayStyleDrawerOpen(holidayStyleDrawer.hidden, true);
  });
  closeHolidayStyleBtn.addEventListener('click', () => setHolidayStyleDrawerOpen(false, true));

  holidayStyleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyHolidayStyle(chip.dataset.hstyle, true, true, true);
      playSoftClick(760);
    });
  });

  guideBtn.addEventListener('click', openGuideModal);
  closeGuideBtn.addEventListener('click', () => closeGuideModal(true));
  guideModal.addEventListener('click', (e) => {
    if (e.target === guideModal) closeGuideModal(true);
  });
  guideBackBtn.addEventListener('click', () => {
    if (guideStep > 0) {
      playSoftClick(560);
      renderGuideStep(guideStep - 1);
    }
  });
  guideNextBtn.addEventListener('click', () => {
    if (guideStep < guideStepCards.length - 1) {
      playSoftClick(700);
      renderGuideStep(guideStep + 1);
    }
  });
  guideDoneBtn.addEventListener('click', () => {
    playSoftClick(820);
    closeGuideModal(true);
    showToast('🍓 Ready to focus! Press Start whenever you are ✨');
  });
  guideDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      playSoftClick(640);
      renderGuideStep(Number(dot.dataset.stepDot) || 0);
    });
  });

  nextInfodumpBtn.addEventListener('click', () => {
    playSoftClick(720);
    showBreakInfodump(true);
  });

  scratchpadToggle.addEventListener('click', () => setScratchpadOpen(!isScratchpadOpen, true));
  closeScratchpadBtn.addEventListener('click', () => setScratchpadOpen(false, true));
  scratchpadBackdrop.addEventListener('click', () => setScratchpadOpen(false, true));

  bunnyTagChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeBunnyTag = chip.dataset.btag;
      bunnyTagChips.forEach((c) => c.classList.toggle('active', c === chip));
      playSoftClick(640);
    });
  });

  scratchpadText.addEventListener('input', () => {
    localStorage.setItem(STORAGE_KEYS.scratchpadDraft, scratchpadText.value);
    updateScratchpadMeta('Saving...');
    clearTimeout(scratchSaveTimer);
    scratchSaveTimer = setTimeout(() => {
      scratchpadStatus.textContent = '✓ Auto-saved';
    }, 320);
  });

  catchBunnyBtn.addEventListener('click', () => {
    const text = scratchpadText.value.trim();
    if (!text) {
      scratchpadText.focus();
      return;
    }
    caughtBunnies.unshift({
      id: `bunny-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      tag: activeBunnyTag,
      text,
    });
    saveCaughtBunnies();
    scratchpadText.value = '';
    localStorage.setItem(STORAGE_KEYS.scratchpadDraft, '');
    updateScratchpadMeta('✓ Caught & saved!');
    renderCaughtBunnies();
    playSoftClick(780);
  });

  copyScratchpadBtn.addEventListener('click', () => {
    const val = scratchpadText.value.trim();
    if (!val) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    playSoftClick(800);
    copyScratchpadBtn.textContent = '✓ Copied';
    setTimeout(() => {
      copyScratchpadBtn.textContent = '📋 Copy';
    }, 1500);
  });

  clearScratchpadBtn.addEventListener('click', () => {
    if (!scratchpadText.value) return;
    scratchpadText.value = '';
    localStorage.setItem(STORAGE_KEYS.scratchpadDraft, '');
    updateScratchpadMeta('✓ Cleared');
    playSoftClick(460);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!settingsModal.hidden) closeSettings();
      else if (!listModal.hidden) closeListModal();
      else if (!wardrobeModal.hidden) closeWardrobe();
      else if (!catAlbumModal.hidden) closeCatAlbum();
      else if (!rouletteModal.hidden) closeRouletteModal();
      else if (!guideModal.hidden) closeGuideModal(true);
      else if (window.MochiPlanner && window.MochiPlanner.closeOpenModals()) return;
      else if (window.MochiSiteMeta && window.MochiSiteMeta.closeOpenModals()) return;
      else if (window.MochiClock && window.MochiClock.closePopover()) return;
      else if (!holidayStyleDrawer.hidden) setHolidayStyleDrawerOpen(false, true);
      else if (isScratchpadOpen) setScratchpadOpen(false, true);
      else if (isSidebarOpen) setSidebarOpen(false, true);
      else if (isZenMode) setZenMode(false, true);
      return;
    }
    const tag = document.activeElement?.tagName;
    if (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      document.activeElement?.isContentEditable ||
      !settingsModal.hidden ||
      !listModal.hidden ||
      !wardrobeModal.hidden ||
      !catAlbumModal.hidden ||
      !rouletteModal.hidden ||
      !guideModal.hidden ||
      (window.MochiPlanner && window.MochiPlanner.isModalOpen()) ||
      (window.MochiSiteMeta && window.MochiSiteMeta.isModalOpen()) ||
      (window.MochiClock && window.MochiClock.isPopoverOpen())
    ) {
      return;
    }

    if (e.key === '?') {
      openGuideModal();
      return;
    }

    if (e.code === 'Space') {
      if (window.MochiGames && window.MochiGames.getActiveView() === 'games') return;
      e.preventDefault();
      if (isRunning) stopTimer(true);
      else startTimer();
    } else if (e.key === 'r' || e.key === 'R') {
      if (window.MochiGames && window.MochiGames.getActiveView() === 'games') return;
      resetTimer();
    } else if (e.key === 'd' || e.key === 'D') {
      if (window.MochiGames && window.MochiGames.getActiveView() === 'games') return;
      toggleTheme();
    } else if (e.key === 'm' || e.key === 'M') {
      toggleLofiPlayback();
    } else if (e.key === 's' || e.key === 'S') {
      if (window.MochiGames && window.MochiGames.getActiveView() === 'games') return;
      setSidebarOpen(!isSidebarOpen, true);
    } else if (e.key === 'p' || e.key === 'P') {
      if (isZenMode) return;
      setScratchpadOpen(!isScratchpadOpen, true);
    } else if (e.key === 'z' || e.key === 'Z') {
      if (window.MochiGames && window.MochiGames.getActiveView() === 'games') return;
      setZenMode(!isZenMode, true);
    }
  });

  // Expose safe bridge for Mini-Games & High Scores module
  window.MochiBridge = {
    isSoundEnabled: () => soundEnabled,
    playPop: (freq = 660) => playSoftClick(freq),
    playChime: () => playCompletionChime(),
    renderHeatmap: () => renderFocusHeatmap(),
    celebrate: (count = 45) => launchConfetti(count),
    showToast: (msg) => showToast(msg),
    setMascotBubble: (msg) => {
      if (mascotBubble && msg) mascotBubble.textContent = msg;
    },
    unlockMysteryCrown: (equipNow = false) => {
      const chip = document.getElementById('crownStyleChip');
      if (chip) chip.hidden = false;
      if (equipNow) applyHolidayStyle('crown', true, true, true);
    },
    closeSettingsIfOpen: () => {
      if (!settingsModal.hidden) closeSettings();
    },
    openSettingsBackup: () => {
      openSettings();
      if (exportBackupBtn) {
        requestAnimationFrame(() => {
          exportBackupBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    },
    toggleTimer: () => {
      if (isRunning) stopTimer(true);
      else startTimer();
    },
    pinFocusIntent: (label) => {
      pinnedTaskRef = null;
      savePinnedTaskRef();
      pinnedCustomFocus = String(label || '').trim();
      renderTaskStudio();
      if (currentMode !== 'focus') {
        switchMode('focus', { autoStart: false, playClick: false });
      }
      if (window.MochiGames && typeof window.MochiGames.switchView === 'function') {
        window.MochiGames.switchView('focus', false);
      }
      playSoftClick(780);
      showToast(`🎯 Pinned to Focus: ${pinnedCustomFocus}`);
    },
    isAnyModalOpen: () =>
      !settingsModal.hidden ||
      !listModal.hidden ||
      !wardrobeModal.hidden ||
      !catAlbumModal.hidden ||
      !rouletteModal.hidden ||
      !guideModal.hidden ||
      Boolean(window.MochiPlanner && window.MochiPlanner.isModalOpen()) ||
      Boolean(window.MochiSiteMeta && window.MochiSiteMeta.isModalOpen()) ||
      Boolean(window.MochiClock && window.MochiClock.isPopoverOpen()),
  };

  if (navMiniPlayBtn) {
    navMiniPlayBtn.addEventListener('click', () => {
      window.MochiBridge.toggleTimer();
    });
  }

  // ============================================================
  // Initialize App
  // ============================================================
  initTheme();
  generateStars();
  syncSoundUI();
  initLofiUI();
  initSidebar();
  initScratchpad();
  buildRouletteWheel();
  initPwaSupport();
  applyEquippedOutfit(false);
  applyHolidayStyle(holidayStyle, false, false);
  applySnow(snowEnabled, false, false);
  applyCalmMode(focusPrefs.calmMode, false);
  setZenMode(false, false);
  syncWardrobeUI();
  syncCatAlbumUI();
  renderTaskStudio();
  renderFocusHeatmap();
  applyVibe(currentVibe, false, false);
  switchMode('focus', { autoStart: false, playClick: false });
})();

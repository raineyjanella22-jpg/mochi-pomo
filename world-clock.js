/* ============================================================
   Mochi Pomo — Sleek Corner Digital World Clock Widget
   UTC + Local + up to 4 custom IANA time zones with independent
   Month & Day dates, tabular-nums, and click-to-customize popover
   ============================================================ */

(() => {
  const STORAGE_KEY = 'mochi_pomo_world_clock';
  const MAX_CUSTOM_ZONES = 4;

  const FALLBACK_ZONES = [
    'UTC',
    'Pacific/Honolulu',
    'America/Anchorage',
    'America/Los_Angeles',
    'America/Denver',
    'America/Chicago',
    'America/New_York',
    'America/Toronto',
    'America/Mexico_City',
    'America/Sao_Paulo',
    'America/Argentina/Buenos_Aires',
    'Europe/London',
    'Europe/Dublin',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Madrid',
    'Europe/Rome',
    'Europe/Monaco',
    'Europe/Athens',
    'Africa/Johannesburg',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Bangkok',
    'Asia/Singapore',
    'Asia/Manila',
    'Asia/Shanghai',
    'Asia/Hong_Kong',
    'Asia/Taipei',
    'Asia/Seoul',
    'Asia/Tokyo',
    'Australia/Sydney',
    'Pacific/Auckland',
  ];

  const storage = () => window.MochiStorage || {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  const bridge = () => window.MochiBridge || {};
  const playPop = (freq) => bridge().playPop && bridge().playPop(freq);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);

  // DOM References
  const widget = document.getElementById('worldClockWidget');
  const pillBtn = document.getElementById('worldClockPill');
  const rowsHost = document.getElementById('worldClockRows');
  const popover = document.getElementById('worldClockPopover');
  const closePopBtn = document.getElementById('closeClockPopBtn');

  const toggleUtcBtn = document.getElementById('wcToggleUtc');
  const toggleLocalBtn = document.getElementById('wcToggleLocal');
  const toggleDateBtn = document.getElementById('wcToggleDate');
  const toggleWeekdayBtn = document.getElementById('wcToggleWeekday');
  const toggle12hBtn = document.getElementById('wcToggle12h');
  const toggleSecondsBtn = document.getElementById('wcToggleSeconds');

  const quickPickBtns = Array.from(document.querySelectorAll('.wc-quick-chip'));
  const customCountEl = document.getElementById('wcCustomCount');
  const addZoneForm = document.getElementById('wcAddZoneForm');
  const zoneSearchInput = document.getElementById('wcZoneSearch');
  const zoneSelect = document.getElementById('wcZoneSelect');
  const customLabelInput = document.getElementById('wcCustomLabelInput');
  const customListEl = document.getElementById('wcCustomList');

  // Settings Modal Controls
  const clockPositionSelect = document.getElementById('clockPositionSelect');
  const zenShowClockInput = document.getElementById('zenShowClockInput');

  if (!widget || !pillBtn || !rowsHost || !popover) return;

  // ============================================================
  // Full IANA Time Zone Catalog (Guarantees "UTC" at top)
  // ============================================================
  function buildAllTimeZones() {
    let zones = [];
    if (typeof Intl !== 'undefined' && typeof Intl.supportedValuesOf === 'function') {
      try {
        const supported = Intl.supportedValuesOf('timeZone');
        zones = Array.isArray(supported) && supported.length > 0 ? supported : [...FALLBACK_ZONES];
      } catch {
        zones = [...FALLBACK_ZONES];
      }
    } else {
      zones = [...FALLBACK_ZONES];
    }
    const filtered = zones.filter((z) => z && z !== 'UTC');
    return ['UTC', ...filtered];
  }

  const ALL_TIME_ZONES = buildAllTimeZones();

  function defaultLabelForTz(tz) {
    if (tz === 'UTC') return 'UTC';
    const parts = tz.split('/');
    return (parts[parts.length - 1] || tz).replace(/_/g, ' ').slice(0, 14);
  }

  function isValidTimeZone(tz) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
      return true;
    } catch {
      return false;
    }
  }

  // ============================================================
  // State & Persistence
  // ============================================================
  function loadState() {
    const validPos = ['bottom-right', 'bottom-left', 'top-right', 'hidden'];
    try {
      const raw = JSON.parse(storage().get(STORAGE_KEY) || '{}');
      const customZones = Array.isArray(raw.customZones)
        ? raw.customZones
            .filter((z) => z && typeof z.tz === 'string' && isValidTimeZone(z.tz))
            .slice(0, MAX_CUSTOM_ZONES)
            .map((z) => ({
              id: z.id || `tz-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
              tz: z.tz,
              label: (typeof z.label === 'string' && z.label.trim())
                ? z.label.trim().slice(0, 16)
                : defaultLabelForTz(z.tz),
            }))
        : [];
      return {
        position: validPos.includes(raw.position) ? raw.position : 'bottom-right',
        showUtc: raw.showUtc !== undefined ? Boolean(raw.showUtc) : true,
        showLocal: raw.showLocal !== undefined ? Boolean(raw.showLocal) : true,
        showDate: raw.showDate !== undefined ? Boolean(raw.showDate) : true,
        showWeekday: Boolean(raw.showWeekday),
        hour12: Boolean(raw.hour12),
        showSeconds: Boolean(raw.showSeconds),
        showInZen: Boolean(raw.showInZen),
        customZones,
      };
    } catch {
      return {
        position: 'bottom-right',
        showUtc: true,
        showLocal: true,
        showDate: true,
        showWeekday: false,
        hour12: false,
        showSeconds: false,
        showInZen: false,
        customZones: [],
      };
    }
  }

  let state = loadState();
  let isPopoverOpen = false;

  function saveState() {
    storage().set(STORAGE_KEY, JSON.stringify(state));
  }

  // ============================================================
  // Independent Per-Zone Date & Time Formatting
  // ============================================================
  function formatZoneDateTime(now, timeZone) {
    const dateOpts = {
      month: 'short',
      day: 'numeric',
    };
    if (state.showWeekday) dateOpts.weekday = 'short';
    if (timeZone) dateOpts.timeZone = timeZone;

    const timeOpts = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: state.hour12,
    };
    if (state.showSeconds) timeOpts.second = '2-digit';
    if (timeZone) timeOpts.timeZone = timeZone;

    try {
      const dateStr = state.showDate
        ? new Intl.DateTimeFormat('en-US', dateOpts).format(now)
        : '';
      const timeStr = new Intl.DateTimeFormat('en-US', timeOpts).format(now);
      return { dateStr, timeStr };
    } catch {
      // Ultra-safe fallback for older Android WebViews with limited ICU data
      const pad = (n) => String(n).padStart(2, '0');
      const isUtc = timeZone === 'UTC';
      const h = isUtc ? now.getUTCHours() : now.getHours();
      const m = isUtc ? now.getUTCMinutes() : now.getMinutes();
      const s = isUtc ? now.getUTCSeconds() : now.getSeconds();
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mon = months[isUtc ? now.getUTCMonth() : now.getMonth()];
      const day = isUtc ? now.getUTCDate() : now.getDate();
      const dateStr = state.showDate ? `${mon} ${day}` : '';
      const timeStr = state.showSeconds ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
      return { dateStr, timeStr };
    }
  }

  function renderClockRows() {
    const now = new Date();
    const displayEntries = [];

    if (state.showUtc) {
      displayEntries.push({ label: 'UTC', tz: 'UTC' });
    }
    if (state.showLocal) {
      displayEntries.push({ label: 'Local', tz: undefined });
    }
    state.customZones.forEach((z) => {
      displayEntries.push({ label: z.label, tz: z.tz });
    });

    if (displayEntries.length === 0) {
      rowsHost.innerHTML = `<span class="wc-row"><span class="wc-label">Clock</span><span class="wc-date">Click to pick zones</span></span>`;
      return;
    }

    const frag = document.createDocumentFragment();
    displayEntries.forEach((entry) => {
      const { dateStr, timeStr } = formatZoneDateTime(now, entry.tz);
      const row = document.createElement('span');
      row.className = 'wc-row';

      const lbl = document.createElement('span');
      lbl.className = 'wc-label';
      lbl.textContent = entry.label;
      row.appendChild(lbl);

      if (state.showDate && dateStr) {
        const sep1 = document.createElement('span');
        sep1.className = 'wc-sep';
        sep1.textContent = '·';

        const dt = document.createElement('span');
        dt.className = 'wc-date';
        dt.textContent = dateStr;

        row.append(sep1, dt);
      }

      const sep2 = document.createElement('span');
      sep2.className = 'wc-sep';
      sep2.textContent = '·';

      const tm = document.createElement('span');
      tm.className = 'wc-time';
      tm.textContent = timeStr;

      row.append(sep2, tm);
      frag.appendChild(row);
    });

    rowsHost.innerHTML = '';
    rowsHost.appendChild(frag);
  }

  // ============================================================
  // Popover & Settings UI Sync
  // ============================================================
  function syncWidgetPositionAndZen() {
    widget.setAttribute('data-pos', state.position);
    widget.setAttribute('data-zen-show', String(state.showInZen));
    if (clockPositionSelect) clockPositionSelect.value = state.position;
    if (zenShowClockInput) zenShowClockInput.checked = state.showInZen;
  }

  function syncPopoverControls() {
    const syncChip = (btn, active) => {
      if (!btn) return;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    };

    syncChip(toggleUtcBtn, state.showUtc);
    syncChip(toggleLocalBtn, state.showLocal);
    syncChip(toggleDateBtn, state.showDate);
    syncChip(toggleWeekdayBtn, state.showWeekday);
    syncChip(toggle12hBtn, state.hour12);
    syncChip(toggleSecondsBtn, state.showSeconds);

    if (toggleWeekdayBtn) {
      toggleWeekdayBtn.disabled = !state.showDate;
      toggleWeekdayBtn.style.opacity = state.showDate ? '1' : '0.45';
    }

    if (customCountEl) {
      customCountEl.textContent = `${state.customZones.length} / ${MAX_CUSTOM_ZONES}`;
    }

    quickPickBtns.forEach((btn) => {
      const exists = state.customZones.some((z) => z.tz === btn.dataset.tz);
      btn.classList.toggle('added', exists);
    });

    renderCustomZonesList();
  }

  function renderZoneSelectOptions(query = '') {
    if (!zoneSelect) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? ALL_TIME_ZONES.filter((tz) => tz.toLowerCase().includes(q))
      : ALL_TIME_ZONES;

    const capped = matches.slice(0, 120);
    zoneSelect.innerHTML = '';

    if (capped.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No matching time zones';
      zoneSelect.appendChild(opt);
      return;
    }

    capped.forEach((tz) => {
      const opt = document.createElement('option');
      opt.value = tz;
      opt.textContent = tz;
      zoneSelect.appendChild(opt);
    });
  }

  function renderCustomZonesList() {
    if (!customListEl) return;
    customListEl.innerHTML = '';

    if (state.customZones.length === 0) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent = 'No extra zones added yet — tap a city chip or search above!';
      customListEl.appendChild(li);
      return;
    }

    state.customZones.forEach((zone, idx) => {
      const li = document.createElement('li');
      li.className = 'wc-custom-row';

      const info = document.createElement('div');
      info.className = 'wc-custom-info';

      const name = document.createElement('span');
      name.className = 'wc-custom-name';
      name.textContent = zone.label;

      const sub = document.createElement('span');
      sub.className = 'wc-custom-tz';
      sub.textContent = zone.tz;

      info.append(name, sub);

      const actions = document.createElement('div');
      actions.className = 'cd-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'task-act-btn';
      upBtn.textContent = '↑';
      upBtn.title = 'Move up';
      upBtn.setAttribute('aria-label', `Move ${zone.label} up`);
      upBtn.disabled = idx === 0;
      upBtn.style.opacity = idx === 0 ? '0.35' : '1';
      upBtn.addEventListener('click', () => {
        if (idx <= 0) return;
        const [item] = state.customZones.splice(idx, 1);
        state.customZones.splice(idx - 1, 0, item);
        saveState();
        playPop(640);
        syncPopoverControls();
        renderClockRows();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'task-act-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Move down';
      downBtn.setAttribute('aria-label', `Move ${zone.label} down`);
      downBtn.disabled = idx === state.customZones.length - 1;
      downBtn.style.opacity = idx === state.customZones.length - 1 ? '0.35' : '1';
      downBtn.addEventListener('click', () => {
        if (idx >= state.customZones.length - 1) return;
        const [item] = state.customZones.splice(idx, 1);
        state.customZones.splice(idx + 1, 0, item);
        saveState();
        playPop(600);
        syncPopoverControls();
        renderClockRows();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-act-btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Remove zone';
      delBtn.setAttribute('aria-label', `Remove ${zone.label}`);
      delBtn.addEventListener('click', () => {
        state.customZones = state.customZones.filter((z) => z.id !== zone.id);
        saveState();
        playPop(440);
        syncPopoverControls();
        renderClockRows();
      });

      actions.append(upBtn, downBtn, delBtn);
      li.append(info, actions);
      customListEl.appendChild(li);
    });
  }

  function addCustomZone(tz, customLabel = '') {
    if (!tz || !isValidTimeZone(tz)) return;
    if (state.customZones.length >= MAX_CUSTOM_ZONES) {
      showToast(`🌐 Max ${MAX_CUSTOM_ZONES} custom zones reached — remove one first!`);
      return;
    }

    const label = customLabel.trim().slice(0, 16) || defaultLabelForTz(tz);
    state.customZones.push({
      id: `tz-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      tz,
      label,
    });
    saveState();
    playPop(760);
    syncPopoverControls();
    renderClockRows();
  }

  function setPopoverOpen(open, playClick = true) {
    isPopoverOpen = Boolean(open);
    popover.hidden = !isPopoverOpen;
    pillBtn.setAttribute('aria-expanded', String(isPopoverOpen));
    if (isPopoverOpen) {
      syncPopoverControls();
    }
    if (playClick) playPop(isPopoverOpen ? 700 : 500);
  }

  // ============================================================
  // Event Listeners
  // ============================================================
  pillBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverOpen(!isPopoverOpen, true);
  });

  if (closePopBtn) {
    closePopBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverOpen(false, true);
    });
  }

  // Keep clicks inside the popover (including re-rendered reorder/delete buttons) from closing it
  popover.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // Close popover on outside click
  document.addEventListener('click', (e) => {
    if (!isPopoverOpen) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (!widget.contains(e.target) && !path.includes(widget)) {
      setPopoverOpen(false, false);
    }
  });

  const bindToggle = (btn, key) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      state[key] = !state[key];
      saveState();
      playPop(state[key] ? 720 : 500);
      syncPopoverControls();
      renderClockRows();
    });
  };

  bindToggle(toggleUtcBtn, 'showUtc');
  bindToggle(toggleLocalBtn, 'showLocal');
  bindToggle(toggleDateBtn, 'showDate');
  bindToggle(toggleWeekdayBtn, 'showWeekday');
  bindToggle(toggle12hBtn, 'hour12');
  bindToggle(toggleSecondsBtn, 'showSeconds');

  quickPickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tz = btn.dataset.tz;
      const existing = state.customZones.find((z) => z.tz === tz);
      if (existing) {
        state.customZones = state.customZones.filter((z) => z.id !== existing.id);
        saveState();
        playPop(460);
        syncPopoverControls();
        renderClockRows();
      } else {
        addCustomZone(tz, btn.dataset.label || '');
      }
    });
  });

  if (zoneSearchInput) {
    zoneSearchInput.addEventListener('input', () => {
      renderZoneSelectOptions(zoneSearchInput.value);
    });
  }

  if (addZoneForm) {
    addZoneForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const tz = zoneSelect ? zoneSelect.value : '';
      const label = customLabelInput ? customLabelInput.value : '';
      if (!tz) return;
      addCustomZone(tz, label);
      if (customLabelInput) customLabelInput.value = '';
    });
  }

  if (clockPositionSelect) {
    clockPositionSelect.addEventListener('change', () => {
      state.position = clockPositionSelect.value;
      if (state.position === 'hidden') setPopoverOpen(false, false);
      saveState();
      syncWidgetPositionAndZen();
      playPop(680);
    });
  }

  if (zenShowClockInput) {
    zenShowClockInput.addEventListener('change', () => {
      state.showInZen = zenShowClockInput.checked;
      saveState();
      syncWidgetPositionAndZen();
      playPop(state.showInZen ? 740 : 500);
    });
  }

  // Expose safe API for app.js
  window.MochiClock = {
    isPopoverOpen: () => isPopoverOpen,
    closePopover: () => {
      if (!isPopoverOpen) return false;
      setPopoverOpen(false, true);
      return true;
    },
    reloadAll: () => {
      state = loadState();
      syncWidgetPositionAndZen();
      syncPopoverControls();
      renderClockRows();
    },
  };

  // ============================================================
  // Initialize & Live 1-Second Ticker
  // ============================================================
  renderZoneSelectOptions('');
  syncWidgetPositionAndZen();
  syncPopoverControls();
  renderClockRows();

  setInterval(renderClockRows, 1000);
})();

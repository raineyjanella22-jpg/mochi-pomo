/* ============================================================
   Mochi Pomo — Cozy Planner Module
   1. Custom Future Event Countdowns (live DD/HH/MM/SS + Star Pin)
   2. Interactive Monthly Calendar (dots + selected day events)
   3. Custom Day Hourly Schedule / Time-Blocking (+ Focus Now!)
   ============================================================ */

(() => {
  const KEYS = {
    countdowns: 'mochi_pomo_countdowns',
    events: 'mochi_pomo_planner_events',
    blocks: 'mochi_pomo_time_blocks',
    hours: 'mochi_pomo_schedule_hours',
  };

  const VALID_COLORS = ['rose', 'peach', 'butter', 'matcha', 'sky', 'lavender'];

  const bridge = () => window.MochiBridge || {};
  const playPop = (freq) => bridge().playPop && bridge().playPop(freq);
  const celebrate = (n) => bridge().celebrate && bridge().celebrate(n);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);

  // ============================================================
  // Date / Time Helpers
  // ============================================================
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function getTodayKey() {
    return toDateKey(new Date());
  }

  function formatHourLabel(hour24) {
    const h = ((hour24 % 24) + 24) % 24;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:00 ${suffix}`;
  }

  function formatTimeStr(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return '';
    const [hStr, mStr] = hhmm.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  }

  function timeToMinutes(hhmm) {
    const [h, m] = (hhmm || '09:00').split(':').map(Number);
    return (Number.isNaN(h) ? 9 : h) * 60 + (Number.isNaN(m) ? 0 : m);
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function formatFriendlyDate(dateKey) {
    const todayKey = getTodayKey();
    const d = parseDateKey(dateKey);
    const label = d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    return dateKey === todayKey ? `Today • ${label}` : label;
  }

  function computeCountdownParts(targetIso) {
    const diffMs = new Date(targetIso).getTime() - Date.now();
    if (Number.isNaN(diffMs) || diffMs <= 0) {
      return { reached: true, days: 0, hours: 0, mins: 0, secs: 0 };
    }
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return { reached: false, days, hours, mins, secs };
  }

  // ============================================================
  // DOM References
  // ============================================================
  const pinnedCountdownBadge = document.getElementById('pinnedCountdownBadge');
  const pcdEmoji = document.getElementById('pcdEmoji');
  const pcdTitle = document.getElementById('pcdTitle');
  const pcdTime = document.getElementById('pcdTime');

  const countdownsGrid = document.getElementById('countdownsGrid');
  const addCountdownBtn = document.getElementById('addCountdownBtn');

  const calMonthLabel = document.getElementById('calMonthLabel');
  const calPrevBtn = document.getElementById('calPrevBtn');
  const calTodayBtn = document.getElementById('calTodayBtn');
  const calNextBtn = document.getElementById('calNextBtn');
  const calGrid = document.getElementById('calGrid');
  const calSelectedDateLabel = document.getElementById('calSelectedDateLabel');
  const addCalEventBtn = document.getElementById('addCalEventBtn');
  const calDayEventsList = document.getElementById('calDayEventsList');

  const scheduleDateLabel = document.getElementById('scheduleDateLabel');
  const scheduleStartHour = document.getElementById('scheduleStartHour');
  const scheduleEndHour = document.getElementById('scheduleEndHour');
  const addTimeBlockBtn = document.getElementById('addTimeBlockBtn');
  const hourlySlotsHost = document.getElementById('hourlySlotsHost');
  const currentTimeLine = document.getElementById('currentTimeLine');

  // Modals
  const countdownModal = document.getElementById('countdownModal');
  const countdownModalTitle = document.getElementById('countdownModalTitle');
  const closeCountdownModalBtn = document.getElementById('closeCountdownModalBtn');
  const cancelCountdownBtn = document.getElementById('cancelCountdownBtn');
  const countdownForm = document.getElementById('countdownForm');
  const cdTitleInput = document.getElementById('cdTitleInput');
  const cdDateInput = document.getElementById('cdDateInput');
  const cdTimeInput = document.getElementById('cdTimeInput');
  const cdEmojiBtns = Array.from(document.querySelectorAll('[data-cd-emoji]'));
  const cdColorBtns = Array.from(document.querySelectorAll('[data-cd-color]'));

  const calEventModal = document.getElementById('calEventModal');
  const calEventModalTitle = document.getElementById('calEventModalTitle');
  const closeCalEventModalBtn = document.getElementById('closeCalEventModalBtn');
  const cancelCalEventBtn = document.getElementById('cancelCalEventBtn');
  const calEventForm = document.getElementById('calEventForm');
  const evTitleInput = document.getElementById('evTitleInput');
  const evDateInput = document.getElementById('evDateInput');
  const evTimeInput = document.getElementById('evTimeInput');
  const evColorBtns = Array.from(document.querySelectorAll('[data-ev-color]'));

  const timeBlockModal = document.getElementById('timeBlockModal');
  const timeBlockModalTitle = document.getElementById('timeBlockModalTitle');
  const closeTimeBlockModalBtn = document.getElementById('closeTimeBlockModalBtn');
  const cancelTimeBlockBtn = document.getElementById('cancelTimeBlockBtn');
  const timeBlockForm = document.getElementById('timeBlockForm');
  const tbTitleInput = document.getElementById('tbTitleInput');
  const tbStartInput = document.getElementById('tbStartInput');
  const tbEndInput = document.getElementById('tbEndInput');
  const tbColorBtns = Array.from(document.querySelectorAll('[data-tb-color]'));

  // ============================================================
  // State & Persistence
  // ============================================================
  function createDefaultCountdowns() {
    const sample = new Date();
    sample.setDate(sample.getDate() + 16);
    sample.setHours(9, 0, 0, 0);
    return [
      {
        id: 'cd-welcome',
        title: 'Cozy Holiday Break',
        targetIso: sample.toISOString(),
        emoji: '🎄',
        color: 'rose',
        pinned: true,
      },
    ];
  }

  const store = () => window.MochiStorage || {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  };

  function loadCountdowns() {
    try {
      const raw = store().get(KEYS.countdowns);
      if (raw === null) return createDefaultCountdowns();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return createDefaultCountdowns();
    }
  }

  function saveCountdowns() {
    store().set(KEYS.countdowns, JSON.stringify(countdowns));
  }

  function loadEvents() {
    try {
      const parsed = JSON.parse(store().get(KEYS.events) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveEvents() {
    store().set(KEYS.events, JSON.stringify(calEvents));
  }

  function loadBlocks() {
    try {
      const parsed = JSON.parse(store().get(KEYS.blocks) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveBlocks() {
    store().set(KEYS.blocks, JSON.stringify(timeBlocksByDate));
  }

  function loadScheduleHours() {
    try {
      const raw = JSON.parse(store().get(KEYS.hours) || '{}');
      const startHour = Number.isInteger(raw.startHour) ? Math.min(22, Math.max(0, raw.startHour)) : 6;
      const endHour = Number.isInteger(raw.endHour) ? Math.min(23, Math.max(startHour + 1, raw.endHour)) : 23;
      return { startHour, endHour };
    } catch {
      return { startHour: 6, endHour: 23 };
    }
  }

  function saveScheduleHours() {
    store().set(KEYS.hours, JSON.stringify(scheduleHours));
  }

  let countdowns = loadCountdowns();
  let calEvents = loadEvents();
  let timeBlocksByDate = loadBlocks();
  let scheduleHours = loadScheduleHours();

  const todayDate = new Date();
  let viewYear = todayDate.getFullYear();
  let viewMonth = todayDate.getMonth();
  let selectedDateKey = getTodayKey();

  // Modal edit states
  let editingCountdownId = null;
  let cdSelectedEmoji = '🎄';
  let cdSelectedColor = 'rose';

  let editingEventId = null;
  let evSelectedColor = 'rose';

  let editingBlockId = null;
  let tbSelectedColor = 'lavender';

  // ============================================================
  // 1. Custom Future Event Countdowns
  // ============================================================
  function getSortedCountdowns() {
    return [...countdowns].sort(
      (a, b) => new Date(a.targetIso).getTime() - new Date(b.targetIso).getTime()
    );
  }

  function updatePinnedCountdownBadge() {
    const pinned = countdowns.find((c) => c.pinned);
    if (!pinned) {
      pinnedCountdownBadge.hidden = true;
      return;
    }
    const parts = computeCountdownParts(pinned.targetIso);
    pcdEmoji.textContent = pinned.emoji || '✨';
    pcdTitle.textContent = pinned.title;
    pcdTime.textContent = parts.reached
      ? "🎉 It's here!"
      : `${parts.days}d ${pad2(parts.hours)}h ${pad2(parts.mins)}m`;
    pinnedCountdownBadge.hidden = false;
  }

  function renderCountdowns() {
    const sorted = getSortedCountdowns();
    countdownsGrid.innerHTML = '';

    if (sorted.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'task-empty';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'No upcoming countdowns yet — click "+ Add Countdown" to track a special day! ✨';
      countdownsGrid.appendChild(empty);
      updatePinnedCountdownBadge();
      return;
    }

    sorted.forEach((cd) => {
      const color = VALID_COLORS.includes(cd.color) ? cd.color : 'rose';
      const card = document.createElement('article');
      card.className = `cd-card pcolor-${color}${cd.pinned ? ' pinned' : ''}`;
      card.dataset.cdId = cd.id;

      const targetDate = new Date(cd.targetIso);
      const targetStr = Number.isNaN(targetDate.getTime())
        ? ''
        : targetDate.toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          });

      const top = document.createElement('div');
      top.className = 'cd-card-top';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'cd-title-group';

      const emojiBox = document.createElement('div');
      emojiBox.className = 'cd-emoji-box';
      emojiBox.textContent = cd.emoji || '✨';

      const meta = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.className = 'cd-name';
      h3.textContent = cd.title;
      const sub = document.createElement('p');
      sub.className = 'cd-target-str';
      sub.textContent = targetStr;
      meta.append(h3, sub);
      titleGroup.append(emojiBox, meta);

      const actions = document.createElement('div');
      actions.className = 'cd-actions';

      const starBtn = document.createElement('button');
      starBtn.type = 'button';
      starBtn.className = `task-act-btn cd-star-btn${cd.pinned ? ' pinned' : ''}`;
      starBtn.title = cd.pinned ? 'Unpin from top bar' : 'Star & pin to top bar';
      starBtn.setAttribute('aria-label', starBtn.title);
      starBtn.textContent = cd.pinned ? '★' : '☆';
      starBtn.addEventListener('click', () => {
        const willPin = !cd.pinned;
        countdowns.forEach((item) => {
          item.pinned = willPin && item.id === cd.id;
        });
        saveCountdowns();
        playPop(willPin ? 820 : 520);
        renderCountdowns();
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-act-btn';
      editBtn.title = 'Edit countdown';
      editBtn.setAttribute('aria-label', `Edit ${cd.title}`);
      editBtn.textContent = '✏️';
      editBtn.addEventListener('click', () => openCountdownModal(cd));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-act-btn';
      delBtn.title = 'Delete countdown';
      delBtn.setAttribute('aria-label', `Delete ${cd.title}`);
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        countdowns = countdowns.filter((item) => item.id !== cd.id);
        saveCountdowns();
        playPop(440);
        renderCountdowns();
        renderCalendar();
      });

      actions.append(starBtn, editBtn, delBtn);
      top.append(titleGroup, actions);

      const tickerHost = document.createElement('div');
      tickerHost.className = 'cd-ticker-host';
      tickerHost.dataset.tickerFor = cd.id;

      card.append(top, tickerHost);
      countdownsGrid.appendChild(card);
    });

    tickCountdowns();
  }

  function tickCountdowns() {
    countdowns.forEach((cd) => {
      const host = countdownsGrid.querySelector(`[data-ticker-for="${cd.id}"]`);
      if (!host) return;
      const parts = computeCountdownParts(cd.targetIso);
      if (parts.reached) {
        host.innerHTML = `<div class="cd-reached-pill">🎉 It's here! Celebrate! ✨</div>`;
      } else {
        host.innerHTML = `
          <div class="cd-ticker">
            <div class="cd-unit"><strong>${parts.days}</strong><span>Days</span></div>
            <div class="cd-unit"><strong>${pad2(parts.hours)}</strong><span>Hours</span></div>
            <div class="cd-unit"><strong>${pad2(parts.mins)}</strong><span>Mins</span></div>
            <div class="cd-unit"><strong>${pad2(parts.secs)}</strong><span>Secs</span></div>
          </div>
        `;
      }
    });
    updatePinnedCountdownBadge();
  }

  function syncCdModalPickers() {
    cdEmojiBtns.forEach((b) => b.classList.toggle('active', b.dataset.cdEmoji === cdSelectedEmoji));
    cdColorBtns.forEach((b) => b.classList.toggle('active', b.dataset.cdColor === cdSelectedColor));
  }

  function openCountdownModal(existing = null) {
    if (existing) {
      editingCountdownId = existing.id;
      countdownModalTitle.textContent = '✏️ Edit Countdown';
      cdTitleInput.value = existing.title;
      const dt = new Date(existing.targetIso);
      cdDateInput.value = toDateKey(dt);
      cdTimeInput.value = `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
      cdSelectedEmoji = existing.emoji || '🎄';
      cdSelectedColor = existing.color || 'rose';
    } else {
      editingCountdownId = null;
      countdownModalTitle.textContent = '⏳ New Countdown';
      cdTitleInput.value = '';
      const def = new Date();
      def.setDate(def.getDate() + 7);
      cdDateInput.value = toDateKey(def);
      cdTimeInput.value = '09:00';
      cdSelectedEmoji = '🎄';
      cdSelectedColor = 'rose';
    }
    syncCdModalPickers();
    countdownModal.hidden = false;
    cdTitleInput.focus();
  }

  function closeCountdownModal() {
    countdownModal.hidden = true;
  }

  // ============================================================
  // 2. Interactive Monthly Calendar + Selected Day Events
  // ============================================================
  function getDotsForDate(dateKey) {
    const colors = [];
    calEvents.forEach((ev) => {
      if (ev.dateKey === dateKey) colors.push(ev.color || 'rose');
    });
    countdowns.forEach((cd) => {
      const dt = new Date(cd.targetIso);
      if (!Number.isNaN(dt.getTime()) && toDateKey(dt) === dateKey) {
        colors.push(cd.color || 'butter');
      }
    });
    const blocks = timeBlocksByDate[dateKey] || [];
    blocks.forEach((b) => colors.push(b.color || 'lavender'));
    // Deduplicate up to 3 cute dots per day
    return [...new Set(colors)].slice(0, 3);
  }

  function renderCalendar() {
    const monthStart = new Date(viewYear, viewMonth, 1);
    calMonthLabel.textContent = monthStart.toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });

    const firstWeekday = monthStart.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    const todayKey = getTodayKey();

    calGrid.innerHTML = '';

    // 42 cells (6 clean weeks) or 35 if fits in 5 rows
    const totalCells = firstWeekday + daysInMonth > 35 ? 42 : 35;

    for (let i = 0; i < totalCells; i++) {
      let cellDate;
      let isOtherMonth = false;
      if (i < firstWeekday) {
        cellDate = new Date(viewYear, viewMonth - 1, prevMonthDays - firstWeekday + i + 1);
        isOtherMonth = true;
      } else if (i >= firstWeekday + daysInMonth) {
        cellDate = new Date(viewYear, viewMonth + 1, i - (firstWeekday + daysInMonth) + 1);
        isOtherMonth = true;
      } else {
        cellDate = new Date(viewYear, viewMonth, i - firstWeekday + 1);
      }

      const key = toDateKey(cellDate);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-cell';
      btn.dataset.dateKey = key;
      if (isOtherMonth) btn.classList.add('other-month');
      if (key === todayKey) btn.classList.add('is-today');
      if (key === selectedDateKey) btn.classList.add('selected');
      btn.setAttribute('aria-label', cellDate.toDateString());
      btn.setAttribute('aria-pressed', String(key === selectedDateKey));

      const num = document.createElement('span');
      num.textContent = String(cellDate.getDate());

      const dotsWrap = document.createElement('span');
      dotsWrap.className = 'cal-dots';
      const dotColors = getDotsForDate(key);
      dotColors.forEach((c) => {
        const dot = document.createElement('span');
        dot.className = `cal-dot pcolor-${VALID_COLORS.includes(c) ? c : 'rose'}`;
        dotsWrap.appendChild(dot);
      });

      btn.append(num, dotsWrap);
      btn.addEventListener('click', () => {
        selectedDateKey = key;
        if (isOtherMonth) {
          viewYear = cellDate.getFullYear();
          viewMonth = cellDate.getMonth();
        }
        playPop(660);
        renderCalendar();
        renderSelectedDayEvents();
        renderHourlySchedule();
      });

      calGrid.appendChild(btn);
    }

    renderSelectedDayEvents();
  }

  function renderSelectedDayEvents() {
    calSelectedDateLabel.textContent = `Events • ${formatFriendlyDate(selectedDateKey)}`;
    calDayEventsList.innerHTML = '';

    const dayEvents = calEvents
      .filter((e) => e.dateKey === selectedDateKey)
      .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

    const dayCountdowns = countdowns.filter((cd) => {
      const dt = new Date(cd.targetIso);
      return !Number.isNaN(dt.getTime()) && toDateKey(dt) === selectedDateKey;
    });

    if (dayEvents.length === 0 && dayCountdowns.length === 0) {
      const li = document.createElement('li');
      li.className = 'task-empty';
      li.textContent = 'No events scheduled on this date — tap "+ Add Event" to plan ahead 🌸';
      calDayEventsList.appendChild(li);
      return;
    }

    dayCountdowns.forEach((cd) => {
      const color = VALID_COLORS.includes(cd.color) ? cd.color : 'rose';
      const li = document.createElement('li');
      li.className = `cal-event-row pcolor-${color}`;
      const info = document.createElement('div');
      info.className = 'cal-event-info';
      const title = document.createElement('span');
      title.className = 'cal-event-title';
      title.textContent = `${cd.emoji || '⏳'} ${cd.title} (Countdown)`;
      const time = document.createElement('span');
      time.className = 'cal-event-time';
      const dt = new Date(cd.targetIso);
      time.textContent = dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      info.append(title, time);
      li.append(info);
      calDayEventsList.appendChild(li);
    });

    dayEvents.forEach((ev) => {
      const color = VALID_COLORS.includes(ev.color) ? ev.color : 'rose';
      const li = document.createElement('li');
      li.className = `cal-event-row pcolor-${color}`;

      const info = document.createElement('div');
      info.className = 'cal-event-info';
      const title = document.createElement('span');
      title.className = 'cal-event-title';
      title.textContent = ev.title;
      const time = document.createElement('span');
      time.className = 'cal-event-time';
      time.textContent = ev.time ? formatTimeStr(ev.time) : 'All day';
      info.append(title, time);

      const actions = document.createElement('div');
      actions.className = 'cd-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'task-act-btn';
      editBtn.title = 'Edit event';
      editBtn.setAttribute('aria-label', `Edit ${ev.title}`);
      editBtn.textContent = '✏️';
      editBtn.addEventListener('click', () => openCalEventModal(ev));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'task-act-btn';
      delBtn.title = 'Delete event';
      delBtn.setAttribute('aria-label', `Delete ${ev.title}`);
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        calEvents = calEvents.filter((item) => item.id !== ev.id);
        saveEvents();
        playPop(440);
        renderCalendar();
      });

      actions.append(editBtn, delBtn);
      li.append(info, actions);
      calDayEventsList.appendChild(li);
    });
  }

  function syncEvColorPickers() {
    evColorBtns.forEach((b) => b.classList.toggle('active', b.dataset.evColor === evSelectedColor));
  }

  function openCalEventModal(existing = null) {
    if (existing) {
      editingEventId = existing.id;
      calEventModalTitle.textContent = '✏️ Edit Event';
      evTitleInput.value = existing.title;
      evDateInput.value = existing.dateKey;
      evTimeInput.value = existing.time || '';
      evSelectedColor = existing.color || 'rose';
    } else {
      editingEventId = null;
      calEventModalTitle.textContent = '📅 Schedule Event';
      evTitleInput.value = '';
      evDateInput.value = selectedDateKey;
      evTimeInput.value = '14:00';
      evSelectedColor = 'rose';
    }
    syncEvColorPickers();
    calEventModal.hidden = false;
    evTitleInput.focus();
  }

  function closeCalEventModal() {
    calEventModal.hidden = true;
  }

  // ============================================================
  // 3. Custom Day Hourly Schedule (Time-Blocking)
  // ============================================================
  function populateHourSelectors() {
    scheduleStartHour.innerHTML = '';
    scheduleEndHour.innerHTML = '';
    for (let h = 0; h <= 23; h++) {
      const opt1 = document.createElement('option');
      opt1.value = String(h);
      opt1.textContent = formatHourLabel(h);
      scheduleStartHour.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = String(h);
      opt2.textContent = formatHourLabel(h);
      scheduleEndHour.appendChild(opt2);
    }
    scheduleStartHour.value = String(scheduleHours.startHour);
    scheduleEndHour.value = String(scheduleHours.endHour);
  }

  function renderHourlySchedule() {
    scheduleDateLabel.textContent = `${formatFriendlyDate(selectedDateKey)} • Time-blocking`;
    const blocks = (timeBlocksByDate[selectedDateKey] || [])
      .slice()
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    hourlySlotsHost.innerHTML = '';

    for (let h = scheduleHours.startHour; h <= scheduleHours.endHour; h++) {
      const row = document.createElement('div');
      row.className = 'hour-row';
      row.dataset.hour = String(h);

      const label = document.createElement('div');
      label.className = 'hour-label';
      label.textContent = formatHourLabel(h).replace(':00 ', ' ');

      const slot = document.createElement('div');
      slot.className = 'hour-slot-area';
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', `Add time block at ${formatHourLabel(h)}`);

      // Blocks whose start hour lands in this slot (or earlier than startHour pinned to first slot)
      const slotBlocks = blocks.filter((b) => {
        const startH = Math.floor(timeToMinutes(b.start) / 60);
        if (h === scheduleHours.startHour && startH < scheduleHours.startHour) return true;
        if (h === scheduleHours.endHour && startH > scheduleHours.endHour) return true;
        return startH === h;
      });

      if (slotBlocks.length === 0) {
        const hint = document.createElement('span');
        hint.className = 'hour-slot-hint';
        hint.textContent = `+ Add block at ${formatHourLabel(h)}`;
        slot.appendChild(hint);
      } else {
        slotBlocks.forEach((block) => {
          const color = VALID_COLORS.includes(block.color) ? block.color : 'lavender';
          const item = document.createElement('div');
          item.className = `time-block-item pcolor-${color}${block.done ? ' done' : ''}`;
          item.addEventListener('click', (e) => e.stopPropagation());

          const check = document.createElement('button');
          check.type = 'button';
          check.className = 'tb-check';
          check.setAttribute('aria-label', block.done ? 'Mark block incomplete' : 'Mark block complete');
          check.textContent = block.done ? '✓' : '';
          check.addEventListener('click', () => {
            block.done = !block.done;
            saveBlocks();
            playPop(block.done ? 860 : 480);
            if (block.done) celebrate(22);
            renderHourlySchedule();
          });

          const main = document.createElement('div');
          main.className = 'tb-main';
          const title = document.createElement('span');
          title.className = 'tb-title';
          title.textContent = block.title;
          const range = document.createElement('span');
          range.className = 'tb-range';
          range.textContent = `${formatTimeStr(block.start)} – ${formatTimeStr(block.end)}`;
          main.append(title, range);

          const actions = document.createElement('div');
          actions.className = 'tb-actions';

          const focusBtn = document.createElement('button');
          focusBtn.type = 'button';
          focusBtn.className = 'tb-focus-btn';
          focusBtn.title = 'Pin this time block to Pomodoro timer & jump to Focus';
          focusBtn.textContent = '🎯 Focus Now';
          focusBtn.addEventListener('click', () => {
            const labelStr = `${formatTimeStr(block.start)} • ${block.title}`;
            if (bridge().pinFocusIntent) {
              bridge().pinFocusIntent(labelStr);
            }
          });

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'task-act-btn';
          editBtn.title = 'Edit time block';
          editBtn.setAttribute('aria-label', `Edit ${block.title}`);
          editBtn.textContent = '✏️';
          editBtn.addEventListener('click', () => openTimeBlockModal(block));

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'task-act-btn';
          delBtn.title = 'Delete time block';
          delBtn.setAttribute('aria-label', `Delete ${block.title}`);
          delBtn.textContent = '✕';
          delBtn.addEventListener('click', () => {
            timeBlocksByDate[selectedDateKey] = (timeBlocksByDate[selectedDateKey] || []).filter(
              (b) => b.id !== block.id
            );
            saveBlocks();
            playPop(440);
            renderHourlySchedule();
            renderCalendar();
          });

          actions.append(focusBtn, editBtn, delBtn);
          item.append(check, main, actions);
          slot.appendChild(item);
        });
      }

      slot.addEventListener('click', () => openTimeBlockModal(null, h));
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openTimeBlockModal(null, h);
        }
      });

      row.append(label, slot);
      hourlySlotsHost.appendChild(row);
    }

    updateCurrentTimeLine();
  }

  function updateCurrentTimeLine() {
    if (selectedDateKey !== getTodayKey()) {
      currentTimeLine.hidden = true;
      return;
    }
    const now = new Date();
    const curHour = now.getHours();
    const curMin = now.getMinutes();

    if (curHour < scheduleHours.startHour || curHour > scheduleHours.endHour) {
      currentTimeLine.hidden = true;
      return;
    }

    const targetRow = hourlySlotsHost.querySelector(`.hour-row[data-hour="${curHour}"]`);
    if (!targetRow) {
      currentTimeLine.hidden = true;
      return;
    }

    const offsetWithinRow = (curMin / 60) * targetRow.offsetHeight;
    currentTimeLine.style.top = `${Math.round(targetRow.offsetTop + offsetWithinRow)}px`;
    currentTimeLine.hidden = false;
  }

  function syncTbColorPickers() {
    tbColorBtns.forEach((b) => b.classList.toggle('active', b.dataset.tbColor === tbSelectedColor));
  }

  function openTimeBlockModal(existing = null, defaultHour = null) {
    if (existing) {
      editingBlockId = existing.id;
      timeBlockModalTitle.textContent = '✏️ Edit Time Block';
      tbTitleInput.value = existing.title;
      tbStartInput.value = existing.start;
      tbEndInput.value = existing.end;
      tbSelectedColor = existing.color || 'lavender';
    } else {
      editingBlockId = null;
      timeBlockModalTitle.textContent = '⏰ Add Time Block';
      tbTitleInput.value = '';
      const h =
        defaultHour !== null
          ? defaultHour
          : Math.min(scheduleHours.endHour, Math.max(scheduleHours.startHour, new Date().getHours()));
      const nextH = Math.min(23, h + 1);
      tbStartInput.value = `${pad2(h)}:00`;
      tbEndInput.value = nextH > h ? `${pad2(nextH)}:00` : `${pad2(h)}:45`;
      tbSelectedColor = 'lavender';
    }
    syncTbColorPickers();
    timeBlockModal.hidden = false;
    tbTitleInput.focus();
  }

  function closeTimeBlockModal() {
    timeBlockModal.hidden = true;
  }

  // ============================================================
  // Event Listeners
  // ============================================================
  if (pinnedCountdownBadge) {
    pinnedCountdownBadge.addEventListener('click', () => {
      if (window.MochiGames && window.MochiGames.switchView) {
        window.MochiGames.switchView('planner', true);
      }
    });
  }

  addCountdownBtn.addEventListener('click', () => openCountdownModal(null));
  closeCountdownModalBtn.addEventListener('click', closeCountdownModal);
  cancelCountdownBtn.addEventListener('click', closeCountdownModal);
  countdownModal.addEventListener('click', (e) => {
    if (e.target === countdownModal) closeCountdownModal();
  });

  cdEmojiBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cdSelectedEmoji = btn.dataset.cdEmoji;
      syncCdModalPickers();
      playPop(680);
    });
  });

  cdColorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cdSelectedColor = btn.dataset.cdColor;
      syncCdModalPickers();
      playPop(680);
    });
  });

  countdownForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = cdTitleInput.value.trim();
    const dateVal = cdDateInput.value;
    const timeVal = cdTimeInput.value || '09:00';
    if (!title || !dateVal) return;

    const target = new Date(`${dateVal}T${timeVal}`);
    if (Number.isNaN(target.getTime())) return;

    if (editingCountdownId) {
      const targetCd = countdowns.find((c) => c.id === editingCountdownId);
      if (targetCd) {
        targetCd.title = title;
        targetCd.targetIso = target.toISOString();
        targetCd.emoji = cdSelectedEmoji;
        targetCd.color = cdSelectedColor;
      }
    } else {
      countdowns.push({
        id: `cd-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        title,
        targetIso: target.toISOString(),
        emoji: cdSelectedEmoji,
        color: cdSelectedColor,
        pinned: countdowns.length === 0,
      });
    }

    saveCountdowns();
    closeCountdownModal();
    playPop(780);
    renderCountdowns();
    renderCalendar();
    showToast(`⏳ Saved countdown: ${cdSelectedEmoji} ${title}`);
  });

  // Calendar Navigation & Event Modal
  calPrevBtn.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    playPop(620);
    renderCalendar();
  });

  calNextBtn.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    playPop(660);
    renderCalendar();
  });

  calTodayBtn.addEventListener('click', () => {
    const now = new Date();
    viewYear = now.getFullYear();
    viewMonth = now.getMonth();
    selectedDateKey = getTodayKey();
    playPop(720);
    renderCalendar();
    renderHourlySchedule();
  });

  addCalEventBtn.addEventListener('click', () => openCalEventModal(null));
  closeCalEventModalBtn.addEventListener('click', closeCalEventModal);
  cancelCalEventBtn.addEventListener('click', closeCalEventModal);
  calEventModal.addEventListener('click', (e) => {
    if (e.target === calEventModal) closeCalEventModal();
  });

  evColorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      evSelectedColor = btn.dataset.evColor;
      syncEvColorPickers();
      playPop(660);
    });
  });

  calEventForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = evTitleInput.value.trim();
    const dateKey = evDateInput.value;
    const time = evTimeInput.value || '';
    if (!title || !dateKey) return;

    if (editingEventId) {
      const targetEv = calEvents.find((ev) => ev.id === editingEventId);
      if (targetEv) {
        targetEv.title = title;
        targetEv.dateKey = dateKey;
        targetEv.time = time;
        targetEv.color = evSelectedColor;
      }
    } else {
      calEvents.push({
        id: `ev-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        title,
        dateKey,
        time,
        color: evSelectedColor,
      });
    }

    selectedDateKey = dateKey;
    const d = parseDateKey(dateKey);
    viewYear = d.getFullYear();
    viewMonth = d.getMonth();

    saveEvents();
    closeCalEventModal();
    playPop(780);
    renderCalendar();
    renderHourlySchedule();
    showToast(`📅 Scheduled: ${title}`);
  });

  // Hourly Day Schedule & Time Block Modal
  scheduleStartHour.addEventListener('change', () => {
    const s = Number(scheduleStartHour.value);
    scheduleHours.startHour = s;
    if (scheduleHours.endHour <= s) {
      scheduleHours.endHour = Math.min(23, s + 1);
      scheduleEndHour.value = String(scheduleHours.endHour);
    }
    saveScheduleHours();
    playPop(640);
    renderHourlySchedule();
  });

  scheduleEndHour.addEventListener('change', () => {
    const end = Number(scheduleEndHour.value);
    scheduleHours.endHour = end;
    if (scheduleHours.startHour >= end) {
      scheduleHours.startHour = Math.max(0, end - 1);
      scheduleStartHour.value = String(scheduleHours.startHour);
    }
    saveScheduleHours();
    playPop(640);
    renderHourlySchedule();
  });

  addTimeBlockBtn.addEventListener('click', () => openTimeBlockModal(null, null));
  closeTimeBlockModalBtn.addEventListener('click', closeTimeBlockModal);
  cancelTimeBlockBtn.addEventListener('click', closeTimeBlockModal);
  timeBlockModal.addEventListener('click', (e) => {
    if (e.target === timeBlockModal) closeTimeBlockModal();
  });

  tbColorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tbSelectedColor = btn.dataset.tbColor;
      syncTbColorPickers();
      playPop(660);
    });
  });

  timeBlockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = tbTitleInput.value.trim();
    const start = tbStartInput.value || '09:00';
    let end = tbEndInput.value || '10:00';
    if (!title) return;
    if (timeToMinutes(end) <= timeToMinutes(start)) {
      const endMins = Math.min(23 * 60 + 55, timeToMinutes(start) + 30);
      end = `${pad2(Math.floor(endMins / 60))}:${pad2(endMins % 60)}`;
    }

    if (!Array.isArray(timeBlocksByDate[selectedDateKey])) {
      timeBlocksByDate[selectedDateKey] = [];
    }

    if (editingBlockId) {
      const target = timeBlocksByDate[selectedDateKey].find((b) => b.id === editingBlockId);
      if (target) {
        target.title = title;
        target.start = start;
        target.end = end;
        target.color = tbSelectedColor;
      }
    } else {
      timeBlocksByDate[selectedDateKey].push({
        id: `tb-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        title,
        start,
        end,
        color: tbSelectedColor,
        done: false,
      });
    }

    saveBlocks();
    closeTimeBlockModal();
    playPop(780);
    renderHourlySchedule();
    renderCalendar();
    showToast(`⏰ Time block saved: ${title}`);
  });

  // Expose Planner hooks for app.js & games.js
  window.MochiPlanner = {
    onShow: () => {
      renderCountdowns();
      renderCalendar();
      renderHourlySchedule();
    },
    isModalOpen: () =>
      !countdownModal.hidden || !calEventModal.hidden || !timeBlockModal.hidden,
    closeOpenModals: () => {
      if (!countdownModal.hidden) {
        closeCountdownModal();
        return true;
      }
      if (!calEventModal.hidden) {
        closeCalEventModal();
        return true;
      }
      if (!timeBlockModal.hidden) {
        closeTimeBlockModal();
        return true;
      }
      return false;
    },
    reloadAll: () => {
      countdowns = loadCountdowns();
      calEvents = loadEvents();
      timeBlocksByDate = loadBlocks();
      scheduleHours = loadScheduleHours();
      populateHourSelectors();
      renderCountdowns();
      renderCalendar();
      renderHourlySchedule();
    },
  };

  // ============================================================
  // Initialize & Live Intervals
  // ============================================================
  populateHourSelectors();
  renderCountdowns();
  renderCalendar();
  renderHourlySchedule();

  setInterval(tickCountdowns, 1000);
  setInterval(updateCurrentTimeLine, 30000);
})();

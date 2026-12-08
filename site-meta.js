/* ============================================================
   Mochi Pomo — Cozy Indie Footer, Support & Privacy Modals
   Edit SITE_CONFIG below to update links, QR tip image, or sponsor banner!
   ============================================================ */

const SITE_CONFIG = {
  // Subtle credit shown in the cozy footer
  creatorCredit: 'Crafted with ☕ & ✨ by Brexie · v1.3',

  // Live Ko-fi support link (opens in a new tab with rel="noopener noreferrer")
  kofiUrl: 'https://ko-fi.com/brexiemochipomo22',
  coffeePlatformLabel: '☕ Treat Brexie on Ko-fi',

  // Optional local QR tip image path (e.g. './icons/coffee-qr.png').
  // Leave empty ('') to hide the QR image slot automatically.
  qrImagePath: '',
  qrCaption: 'Scan to tip an iced coffee 🧊☕',

  // Paste your feedback form URL, GitHub Issues URL, or mailto: address here
  feedbackUrl: 'https://github.com/raineyjanella22-jpg/mochi-pomo/issues',

  // Optional tasteful single-line Cozy Sponsor / Indie Pick banner (completely hidden when enabled: false)
  sponsor: {
    enabled: false,
    badge: '✨ Cozy Pick',
    text: 'Discover a gentle indie tool made for calm focus',
    ctaLabel: 'Visit →',
    url: 'https://example.com',
  },
};

window.SITE_CONFIG = SITE_CONFIG;

(() => {
  const bridge = () => window.MochiBridge || {};
  const playPop = (freq) => bridge().playPop && bridge().playPop(freq);
  const showToast = (msg) => bridge().showToast && bridge().showToast(msg);

  // Footer & Sponsor DOM
  const footerCredit = document.getElementById('footerCredit');
  const coffeeBtn = document.getElementById('coffeeBtn');
  const privacyBtn = document.getElementById('privacyBtn');
  const shareBtn = document.getElementById('shareBtn');
  const feedbackLink = document.getElementById('feedbackLink');

  const sponsorBar = document.getElementById('cozySponsorBar');
  const sponsorBadge = document.getElementById('sponsorBadge');
  const sponsorText = document.getElementById('sponsorText');
  const sponsorLink = document.getElementById('sponsorLink');

  // Coffee Support Modal DOM
  const coffeeModal = document.getElementById('coffeeModal');
  const closeCoffeeModalBtn = document.getElementById('closeCoffeeModalBtn');
  const dismissCoffeeBtn = document.getElementById('dismissCoffeeBtn');
  const coffeeCtaLink = document.getElementById('coffeeCtaLink');
  const coffeeSoonNote = document.getElementById('coffeeSoonNote');
  const coffeeQrCard = document.getElementById('coffeeQrCard');
  const coffeeQrImg = document.getElementById('coffeeQrImg');
  const coffeeQrCaption = document.getElementById('coffeeQrCaption');

  // Privacy Modal DOM
  const privacyModal = document.getElementById('privacyModal');
  const closePrivacyModalBtn = document.getElementById('closePrivacyModalBtn');
  const closePrivacyDoneBtn = document.getElementById('closePrivacyDoneBtn');
  const privacyOpenSettingsBtn = document.getElementById('privacyOpenSettingsBtn');

  // ============================================================
  // Apply SITE_CONFIG to Footer, Modals, and Optional Sponsor Hook
  // ============================================================
  function applySiteConfig() {
    if (footerCredit && SITE_CONFIG.creatorCredit) {
      footerCredit.textContent = SITE_CONFIG.creatorCredit;
    }

    // Feedback link
    if (feedbackLink) {
      const fbUrl = String(SITE_CONFIG.feedbackUrl || '').trim();
      if (fbUrl) {
        feedbackLink.href = fbUrl;
        if (fbUrl.startsWith('mailto:')) {
          feedbackLink.removeAttribute('target');
          feedbackLink.removeAttribute('rel');
        } else {
          feedbackLink.target = '_blank';
          feedbackLink.rel = 'noopener noreferrer';
        }
      } else {
        feedbackLink.href = '#';
        feedbackLink.addEventListener('click', (e) => {
          e.preventDefault();
          showToast('💌 Feedback form link coming soon!');
        });
      }
    }

    // Coffee CTA link (live Ko-fi)
    if (coffeeCtaLink && coffeeSoonNote) {
      const cUrl = String(SITE_CONFIG.kofiUrl || SITE_CONFIG.coffeeUrl || '').trim();
      if (cUrl) {
        coffeeCtaLink.href = cUrl;
        coffeeCtaLink.target = '_blank';
        coffeeCtaLink.rel = 'noopener noreferrer';
        coffeeCtaLink.textContent = SITE_CONFIG.coffeePlatformLabel || '☕ Buy an Iced Coffee';
        coffeeCtaLink.hidden = false;
        coffeeSoonNote.hidden = true;
      } else {
        coffeeCtaLink.hidden = true;
        coffeeSoonNote.hidden = false;
      }
    }

    // Optional QR Tip Card (auto-hidden whenever qrImagePath is empty)
    if (coffeeQrCard && coffeeQrImg) {
      const qrPath = String(SITE_CONFIG.qrImagePath || SITE_CONFIG.coffeeQrImage || '').trim();
      if (qrPath) {
        coffeeQrImg.src = qrPath;
        const caption = SITE_CONFIG.qrCaption || SITE_CONFIG.coffeeQrCaption;
        if (coffeeQrCaption && caption) {
          coffeeQrCaption.textContent = caption;
        }
        coffeeQrCard.hidden = false;
        coffeeQrImg.onerror = () => {
          coffeeQrCard.hidden = true;
        };
      } else {
        coffeeQrCard.hidden = true;
      }
    }

    // Optional Cozy Sponsor / Indie Pick Hook (stays completely invisible when enabled: false)
    if (sponsorBar) {
      const sp = SITE_CONFIG.sponsor || {};
      if (sp.enabled === true && sp.text) {
        if (sponsorBadge) sponsorBadge.textContent = sp.badge || '✨ Cozy Pick';
        if (sponsorText) sponsorText.textContent = sp.text;
        if (sponsorLink) {
          sponsorLink.textContent = sp.ctaLabel || 'Visit →';
          sponsorLink.href = sp.url || '#';
          sponsorLink.hidden = !sp.url;
        }
        sponsorBar.hidden = false;
      } else {
        sponsorBar.hidden = true;
      }
    }
  }

  // ============================================================
  // Modal Open / Close Helpers
  // ============================================================
  function openCoffeeModal() {
    if (!coffeeModal) return;
    coffeeModal.hidden = false;
    playPop(720);
  }

  function closeCoffeeModal(playClick = true) {
    if (!coffeeModal || coffeeModal.hidden) return false;
    coffeeModal.hidden = true;
    if (playClick) playPop(500);
    return true;
  }

  function openPrivacyModal() {
    if (!privacyModal) return;
    privacyModal.hidden = false;
    playPop(680);
  }

  function closePrivacyModal(playClick = true) {
    if (!privacyModal || privacyModal.hidden) return false;
    privacyModal.hidden = true;
    if (playClick) playPop(500);
    return true;
  }

  // ============================================================
  // Share Current URL to Clipboard
  // ============================================================
  let shareResetTimer = null;

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function handleShareClick() {
    const shareUrl = window.location.href;
    let copied = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copied = true;
      } catch {
        copied = fallbackCopyText(shareUrl);
      }
    } else {
      copied = fallbackCopyText(shareUrl);
    }

    playPop(780);
    if (copied) {
      showToast('🔗 Link copied! Share the cozy focus ✨');
      if (shareBtn) {
        shareBtn.textContent = '✓ Copied!';
        clearTimeout(shareResetTimer);
        shareResetTimer = setTimeout(() => {
          shareBtn.textContent = '🔗 Share';
        }, 1700);
      }
    } else {
      showToast('🔗 Copy the page URL from your address bar to share Mochi Pomo!');
    }
  }

  // ============================================================
  // Event Listeners
  // ============================================================
  if (coffeeBtn) coffeeBtn.addEventListener('click', openCoffeeModal);
  if (closeCoffeeModalBtn) closeCoffeeModalBtn.addEventListener('click', () => closeCoffeeModal(true));
  if (dismissCoffeeBtn) dismissCoffeeBtn.addEventListener('click', () => closeCoffeeModal(true));
  if (coffeeModal) {
    coffeeModal.addEventListener('click', (e) => {
      if (e.target === coffeeModal) closeCoffeeModal(true);
    });
  }

  if (privacyBtn) privacyBtn.addEventListener('click', openPrivacyModal);
  if (closePrivacyModalBtn) closePrivacyModalBtn.addEventListener('click', () => closePrivacyModal(true));
  if (closePrivacyDoneBtn) closePrivacyDoneBtn.addEventListener('click', () => closePrivacyModal(true));
  if (privacyModal) {
    privacyModal.addEventListener('click', (e) => {
      if (e.target === privacyModal) closePrivacyModal(true);
    });
  }

  if (privacyOpenSettingsBtn) {
    privacyOpenSettingsBtn.addEventListener('click', () => {
      closePrivacyModal(false);
      if (bridge().openSettingsBackup) {
        bridge().openSettingsBackup();
      }
    });
  }

  if (shareBtn) shareBtn.addEventListener('click', handleShareClick);

  // Expose safe API for app.js Escape & shortcut guards
  window.MochiSiteMeta = {
    isModalOpen: () =>
      Boolean((coffeeModal && !coffeeModal.hidden) || (privacyModal && !privacyModal.hidden)),
    closeOpenModals: () => {
      if (closeCoffeeModal(true)) return true;
      if (closePrivacyModal(true)) return true;
      return false;
    },
  };

  applySiteConfig();
})();

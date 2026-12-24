const cfg = window.GIFT_CONFIG || {};
const fb = cfg.firebase || {};
const body = document.body;

const xmasAudio = document.getElementById('xmasAudio');
const musicBtn = document.getElementById('musicBtn');

const screenGift = document.getElementById('screenGift');
const screenMerry = document.getElementById('screenMerry');
const screenBouquet = document.getElementById('screenBouquet');

const giftBtn = document.getElementById('giftBtn');
const toBouquetBtn = document.getElementById('toBouquetBtn');
const bouquetBtn = document.getElementById('bouquetBtn');
const readLetterBtn = document.getElementById('readLetterBtn');
const replayBtn = document.getElementById('replayBtn');

const cardOverlay = document.getElementById('cardOverlay');
const creatorOverlay = document.getElementById('creatorOverlay');
const card = document.getElementById('card');

const allowedThemes = {
  christmas: 'theme-christmas',
  valentine: 'theme-valentine',
  midnight: 'theme-midnight'
};

let isOpening = false;
let merryReady = false;
let isMusicPlaying = false;

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function applyTheme(themeName) {
  if (!card || !themeName || !allowedThemes[themeName]) return;
  card.classList.remove(...Object.values(allowedThemes));
  card.classList.add(allowedThemes[themeName]);
}

function hasFirebaseConfig() {
  return Boolean(
    fb.projectId &&
    fb.apiKey &&
    fb.apiKey !== 'PASTE_YOUR_API_KEY_HERE'
  );
}

function getFirestoreCollectionUrl() {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/bouquets`;
}

function generateId(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      id += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return id;
}

// Apply defaults from config.js
const params = new URLSearchParams(window.location.search);
const bouquetId = params.get('id');

setText('giftKicker', cfg.giftKicker || 'A little something for you');
setText('merryTitle', cfg.merryTitle || 'Merry Christmas!');
setText('merrySubtitle', cfg.merrySubtitle || '');
setText('bouquetCaption', cfg.bouquetCaption || '');

if (xmasAudio && cfg.songFile) {
  xmasAudio.src = cfg.songFile;
}

applyTheme(cfg.theme || 'christmas');

function applyDefaultNote() {
  setText('noteTo', cfg.to || '');
  setText('noteGreeting', cfg.greeting || '');
  setText('noteBody', cfg.message || '');
  setText('noteSender', cfg.from || '');
}

async function loadBouquetById(id) {
  if (!/^[a-z0-9]{8,12}$/.test(id)) {
    setText('noteTo', 'Hmm...');
    setText('noteGreeting', '');
    setText('noteBody', "That gift link doesn't look quite right. Double-check the URL and try again.");
    setText('noteSender', '');
    return;
  }

  if (!hasFirebaseConfig()) {
    setText('noteTo', 'Setup needed');
    setText('noteGreeting', '');
    setText('noteBody', 'Add your Firebase apiKey in config.js to load saved notes.');
    setText('noteSender', '');
    return;
  }

  setText('noteTo', '');
  setText('noteGreeting', '');
  setText('noteBody', 'Opening your letter...');
  setText('noteSender', '');

  try {
    const url = `${getFirestoreCollectionUrl()}/${encodeURIComponent(id)}?key=${encodeURIComponent(fb.apiKey)}`;
    const res = await fetch(url);

    if (res.status === 404) {
      setText('noteTo', 'Oops!');
      setText('noteGreeting', '');
      setText('noteBody', "We couldn't find a letter for this link. Ask the sender to check or resend it.");
      setText('noteSender', '');
      return;
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    const fields = data.fields || {};
    const getStr = (key) => (
      fields[key] && typeof fields[key].stringValue === 'string'
        ? fields[key].stringValue
        : ''
    );

    setText('noteTo', getStr('to'));
    setText('noteGreeting', getStr('greeting'));
    setText('noteBody', getStr('msg'));
    setText('noteSender', getStr('from'));
    applyTheme(getStr('theme') || 'christmas');
  } catch (err) {
    setText('noteTo', 'Connection issue');
    setText('noteGreeting', '');
    setText('noteBody', "Couldn't load this letter right now. Check your internet connection and refresh the page.");
    setText('noteSender', '');
  }
}

if (bouquetId) {
  loadBouquetById(bouquetId);
} else {
  applyDefaultNote();
}

// Lightweight falling snow (Stages 1 & 2)
const ambientDots = document.getElementById('ambientDots');
if (ambientDots) {
  for (let i = 0; i < 20; i++) {
    const dot = document.createElement('span');
    dot.className = 'snow-dot';
    const size = (Math.random() * 4 + 2.5).toFixed(1);
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.animationDuration = `${(Math.random() * 6 + 6).toFixed(1)}s`;
    dot.style.animationDelay = `${(Math.random() * 8).toFixed(1)}s`;
    dot.style.setProperty('--drift', `${(Math.random() * 50 - 25).toFixed(0)}px`);
    ambientDots.appendChild(dot);
  }
}

// Lightweight pure-CSS falling lily petals (Stage 3)
const petalsLayer = document.getElementById('petalsLayer');
if (petalsLayer) {
  const petalPalettes = [
    ['#ffffff', '#ffe5ee'],
    ['#fff4f8', '#ffc4d7'],
    ['#ffeaf1', '#ffb0ca']
  ];
  for (let i = 0; i < 18; i++) {
    const petal = document.createElement('span');
    petal.className = 'falling-petal';
    const [c1, c2] = petalPalettes[i % petalPalettes.length];
    petal.style.setProperty('--c1', c1);
    petal.style.setProperty('--c2', c2);
    petal.style.setProperty('--x', `${(Math.random() * 100).toFixed(1)}%`);
    petal.style.setProperty('--size', `${(Math.random() * 11 + 11).toFixed(0)}px`);
    petal.style.setProperty('--alpha', (Math.random() * 0.35 + 0.55).toFixed(2));
    petal.style.setProperty('--duration', `${(Math.random() * 6 + 7).toFixed(1)}s`);
    petal.style.setProperty('--delay', `${(-Math.random() * 12).toFixed(1)}s`);
    petal.style.setProperty('--sway', `${(Math.random() * 80 + 25).toFixed(0)}px`);
    petal.style.setProperty('--rot-start', `${(Math.random() * 360).toFixed(0)}deg`);
    petal.style.setProperty('--rot-end', `${(Math.random() * 360 + 260).toFixed(0)}deg`);
    petalsLayer.appendChild(petal);
  }
}

// Audio + gentle chime fallback if MP3 isn't added yet
function playChimeFallback() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 1.0);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 1.05);
    });
  } catch (e) {
    // Web Audio unavailable
  }
}

function updateMusicBtn() {
  if (musicBtn) {
    musicBtn.textContent = isMusicPlaying ? '♪ Pause Song' : '♪ Play Song';
  }
}

function startSong() {
  if (musicBtn) musicBtn.classList.add('visible');
  if (!xmasAudio) return;
  xmasAudio.volume = 0.65;
  const playPromise = xmasAudio.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        isMusicPlaying = true;
        updateMusicBtn();
      })
      .catch(() => {
        isMusicPlaying = false;
        updateMusicBtn();
        playChimeFallback();
      });
  }
}

if (musicBtn) {
  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isMusicPlaying && xmasAudio) {
      xmasAudio.pause();
      isMusicPlaying = false;
      updateMusicBtn();
    } else {
      startSong();
    }
  });
}

// Sparkle burst when gift opens
function spawnSparkles(originEl) {
  const layer = document.getElementById('sparkleLayer');
  if (!originEl || !layer) return;
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.42;
  const glyphs = ['★', '✦', '✨', '•'];

  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.className = 'burst-star';
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = `${cx}px`;
    s.style.top = `${cy}px`;
    const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
    const dist = 85 + Math.random() * 120;
    s.style.setProperty('--bx', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--by', `${Math.sin(angle) * dist - 40}px`);
    s.style.setProperty('--br', `${Math.random() * 240 - 120}deg`);
    layer.appendChild(s);
    setTimeout(() => s.remove(), 1150);
  }
}

// Stage switcher
function showStage(stageName) {
  body.classList.remove('mode-gift', 'mode-merry', 'mode-bouquet');
  if (screenGift) screenGift.classList.remove('active');
  if (screenMerry) screenMerry.classList.remove('active');
  if (screenBouquet) screenBouquet.classList.remove('active');

  if (stageName === 'gift') {
    body.classList.add('mode-gift');
    if (screenGift) screenGift.classList.add('active');
    if (giftBtn) giftBtn.classList.remove('opening');
    isOpening = false;
    merryReady = false;
  } else if (stageName === 'merry') {
    body.classList.add('mode-merry');
    if (screenMerry) screenMerry.classList.add('active');
    setTimeout(() => { merryReady = true; }, 450);
  } else if (stageName === 'bouquet') {
    body.classList.add('mode-bouquet');
    if (screenBouquet) screenBouquet.classList.add('active');
  }
}

if (giftBtn) {
  giftBtn.addEventListener('click', () => {
    if (isOpening) return;
    isOpening = true;
    startSong();
    giftBtn.classList.add('opening');
    setTimeout(() => spawnSparkles(giftBtn), 260);
    setTimeout(() => showStage('merry'), 1050);
  });
}

const goToBouquet = () => {
  if (!merryReady) return;
  showStage('bouquet');
};
if (screenMerry) screenMerry.addEventListener('click', goToBouquet);
if (toBouquetBtn) {
  toBouquetBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    goToBouquet();
  });
}

const openLetter = () => {
  if (cardOverlay) cardOverlay.classList.add('open');
};
if (bouquetBtn) bouquetBtn.addEventListener('click', openLetter);
if (readLetterBtn) readLetterBtn.addEventListener('click', openLetter);

if (replayBtn) {
  replayBtn.addEventListener('click', () => {
    try {
      if (xmasAudio) xmasAudio.currentTime = 0;
    } catch (e) {
      // Ignore if media isn't loaded yet
    }
    showStage('gift');
  });
}

// Modal controls
const closeCardBtn = document.getElementById('closeCardBtn');
if (closeCardBtn) {
  closeCardBtn.addEventListener('click', () => {
    if (cardOverlay) cardOverlay.classList.remove('open');
  });
}
if (cardOverlay) {
  cardOverlay.addEventListener('click', (e) => {
    if (e.target === cardOverlay) cardOverlay.classList.remove('open');
  });
}

const openCreator = (e) => {
  if (e) e.stopPropagation();
  if (cardOverlay) cardOverlay.classList.remove('open');
  if (creatorOverlay) creatorOverlay.classList.add('open');
};

const createBtn = document.getElementById('createBtn');
const openCreatorTopBtn = document.getElementById('openCreatorTopBtn');
const closeCreatorBtn = document.getElementById('closeCreatorBtn');

if (createBtn) createBtn.addEventListener('click', openCreator);
if (openCreatorTopBtn) openCreatorTopBtn.addEventListener('click', openCreator);
if (closeCreatorBtn) {
  closeCreatorBtn.addEventListener('click', () => {
    if (creatorOverlay) creatorOverlay.classList.remove('open');
  });
}
if (creatorOverlay) {
  creatorOverlay.addEventListener('click', (e) => {
    if (e.target === creatorOverlay) creatorOverlay.classList.remove('open');
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (cardOverlay) cardOverlay.classList.remove('open');
    if (creatorOverlay) creatorOverlay.classList.remove('open');
  }
});

// Save bouquet note to Firestore and return a short ?id= link
async function saveBouquet(payload) {
  const urlBase = getFirestoreCollectionUrl();

  for (let attempt = 0; attempt < 2; attempt++) {
    const id = generateId(8);
    const url = `${urlBase}?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(fb.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          to: { stringValue: payload.to },
          greeting: { stringValue: payload.greeting },
          msg: { stringValue: payload.msg },
          from: { stringValue: payload.from },
          theme: { stringValue: payload.theme }
        }
      })
    });

    if (res.status === 409) continue; // Retry on rare ID collision

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errData = await res.json();
        if (errData && errData.error && errData.error.message) {
          detail = errData.error.message;
        }
      } catch (e) {
        // Keep status code
      }
      throw new Error(detail);
    }

    return id;
  }

  throw new Error('Could not generate a unique link ID. Please try again.');
}

// Match character limits enforced by Firestore rules
const inputToEl = document.getElementById('inputTo');
const inputGreetingEl = document.getElementById('inputGreeting');
const inputBodyEl = document.getElementById('inputBody');
const inputSenderEl = document.getElementById('inputSender');
const inputThemeEl = document.getElementById('inputTheme');

if (inputToEl) inputToEl.maxLength = 100;
if (inputGreetingEl) inputGreetingEl.maxLength = 100;
if (inputBodyEl) inputBodyEl.maxLength = 2000;
if (inputSenderEl) inputSenderEl.maxLength = 100;

const creatorForm = document.getElementById('creatorForm');
const shareOutput = document.getElementById('shareOutput');
let creatorStatus = null;

if (creatorForm) {
  creatorStatus = document.createElement('p');
  creatorStatus.style.cssText = 'font-size:12px; margin-top:10px; line-height:1.4; display:none;';
  creatorForm.appendChild(creatorStatus);

  const showStatus = (text, isError) => {
    creatorStatus.textContent = text;
    creatorStatus.style.color = isError ? '#b42318' : '#157347';
    creatorStatus.style.display = text ? 'block' : 'none';
  };

  creatorForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (shareOutput) shareOutput.classList.remove('visible');
    showStatus('', false);

    if (!hasFirebaseConfig()) {
      showStatus('Add your Firebase apiKey in config.js first.', true);
      return;
    }

    const to = inputToEl ? inputToEl.value.trim() : '';
    const greeting = inputGreetingEl ? inputGreetingEl.value.trim() : '';
    const msg = inputBodyEl ? inputBodyEl.value.trim() : '';
    const from = inputSenderEl ? inputSenderEl.value.trim() : '';
    const theme = (inputThemeEl && allowedThemes[inputThemeEl.value])
      ? inputThemeEl.value
      : 'christmas';

    if (!to || !msg) {
      showStatus('Please fill in both the recipient line and your message.', true);
      return;
    }

    const submitBtn = creatorForm.querySelector('button[type="submit"]');
    const originalLabel = submitBtn ? submitBtn.textContent : 'Generate Share Link';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
    }

    try {
      const id = await saveBouquet({ to, greeting, msg, from, theme });
      const baseUrl = window.location.href.split('?')[0].split('#')[0];
      const shareUrl = `${baseUrl}?id=${id}`;

      const shareUrlInput = document.getElementById('shareUrlInput');
      const previewLinkBtn = document.getElementById('previewLinkBtn');
      if (shareUrlInput) shareUrlInput.value = shareUrl;
      if (previewLinkBtn) previewLinkBtn.href = shareUrl;
      if (shareOutput) shareOutput.classList.add('visible');

      showStatus('Saved! Copy this short link and send it on Instagram.', false);
    } catch (err) {
      showStatus(`Could not save note: ${err.message}`, true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}

const copyLinkBtn = document.getElementById('copyLinkBtn');
if (copyLinkBtn) {
  copyLinkBtn.addEventListener('click', async (e) => {
    const input = document.getElementById('shareUrlInput');
    if (!input) return;
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(input.value);
    } catch (err) {
      input.select();
      document.execCommand('copy');
    }
    btn.textContent = 'Copied!';
    setTimeout(() => (btn.textContent = 'Copy Link'), 1800);
  });
}
const cfg = window.GIFT_CONFIG || {};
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

// Apply defaults from config.js, then allow URL parameters to override
const params = new URLSearchParams(window.location.search);

document.getElementById('giftKicker').textContent = cfg.giftKicker || 'A little something for you';
document.getElementById('merryTitle').textContent = cfg.merryTitle || 'Merry Christmas!';
document.getElementById('merrySubtitle').textContent = cfg.merrySubtitle || '';
document.getElementById('bouquetCaption').textContent = cfg.bouquetCaption || '';
document.getElementById('siteNameLabel').textContent = cfg.siteName || 'Digital Bouquet';

document.getElementById('noteTo').textContent = params.has('to') ? params.get('to') : (cfg.to || '');
document.getElementById('noteGreeting').textContent = params.has('greeting') ? params.get('greeting') : (cfg.greeting || '');
document.getElementById('noteBody').textContent = params.has('msg') ? params.get('msg') : (cfg.message || '');
document.getElementById('noteSender').textContent = params.has('from') ? params.get('from') : (cfg.from || '');

if (cfg.songFile) {
  xmasAudio.src = cfg.songFile;
}

const activeTheme = params.get('theme') || cfg.theme;
if (activeTheme && allowedThemes[activeTheme]) {
  card.classList.remove(...Object.values(allowedThemes));
  card.classList.add(allowedThemes[activeTheme]);
}

// Lightweight falling snow (Stages 1 & 2)
const ambientDots = document.getElementById('ambientDots');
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

// Lightweight pure-CSS falling lily petals (Stage 3)
const petalsLayer = document.getElementById('petalsLayer');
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
  } catch {
    // Web Audio unavailable
  }
}

function updateMusicBtn() {
  musicBtn.textContent = isMusicPlaying ? '♪ Pause Song' : '♪ Play Song';
}

function startSong() {
  musicBtn.classList.add('visible');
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

musicBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (isMusicPlaying) {
    xmasAudio.pause();
    isMusicPlaying = false;
    updateMusicBtn();
  } else {
    startSong();
  }
});

// Sparkle burst when gift opens
function spawnSparkles(originEl) {
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.42;
  const layer = document.getElementById('sparkleLayer');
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
  screenGift.classList.remove('active');
  screenMerry.classList.remove('active');
  screenBouquet.classList.remove('active');

  if (stageName === 'gift') {
    body.classList.add('mode-gift');
    screenGift.classList.add('active');
    giftBtn.classList.remove('opening');
    isOpening = false;
    merryReady = false;
  } else if (stageName === 'merry') {
    body.classList.add('mode-merry');
    screenMerry.classList.add('active');
    setTimeout(() => { merryReady = true; }, 450);
  } else if (stageName === 'bouquet') {
    body.classList.add('mode-bouquet');
    screenBouquet.classList.add('active');
  }
}

giftBtn.addEventListener('click', () => {
  if (isOpening) return;
  isOpening = true;
  startSong();
  giftBtn.classList.add('opening');
  setTimeout(() => spawnSparkles(giftBtn), 260);
  setTimeout(() => showStage('merry'), 1050);
});

const goToBouquet = () => {
  if (!merryReady) return;
  showStage('bouquet');
};
screenMerry.addEventListener('click', goToBouquet);
toBouquetBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  goToBouquet();
});

const openLetter = () => cardOverlay.classList.add('open');
bouquetBtn.addEventListener('click', openLetter);
readLetterBtn.addEventListener('click', openLetter);

replayBtn.addEventListener('click', () => {
  try {
    xmasAudio.currentTime = 0;
  } catch {
    // Ignore if media isn't loaded yet
  }
  showStage('gift');
});

// Modal controls
document.getElementById('closeCardBtn').addEventListener('click', () => cardOverlay.classList.remove('open'));
cardOverlay.addEventListener('click', (e) => {
  if (e.target === cardOverlay) cardOverlay.classList.remove('open');
});

const openCreator = () => {
  cardOverlay.classList.remove('open');
  creatorOverlay.classList.add('open');
};
document.getElementById('createBtn').addEventListener('click', openCreator);
document.getElementById('openCreatorTopBtn').addEventListener('click', openCreator);
document.getElementById('closeCreatorBtn').addEventListener('click', () => creatorOverlay.classList.remove('open'));
creatorOverlay.addEventListener('click', (e) => {
  if (e.target === creatorOverlay) creatorOverlay.classList.remove('open');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    cardOverlay.classList.remove('open');
    creatorOverlay.classList.remove('open');
  }
});

// Shareable link generator
document.getElementById('creatorForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const query = new URLSearchParams({
    to: document.getElementById('inputTo').value.trim(),
    greeting: document.getElementById('inputGreeting').value.trim(),
    msg: document.getElementById('inputBody').value.trim(),
    from: document.getElementById('inputSender').value.trim(),
    theme: document.getElementById('inputTheme').value
  });

  const baseUrl = window.location.href.split('?')[0].split('#')[0];
  const shareUrl = `${baseUrl}?${query.toString()}`;
  document.getElementById('shareUrlInput').value = shareUrl;
  document.getElementById('previewLinkBtn').href = shareUrl;
  document.getElementById('shareOutput').classList.add('visible');
});

document.getElementById('copyLinkBtn').addEventListener('click', async (e) => {
  const input = document.getElementById('shareUrlInput');
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(input.value);
  } catch {
    input.select();
    document.execCommand('copy');
  }
  btn.textContent = 'Copied!';
  setTimeout(() => (btn.textContent = 'Copy Link'), 1800);
});
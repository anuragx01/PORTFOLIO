const screens = document.querySelectorAll('.screen');
const show = (id) => screens.forEach((s) => s.classList.toggle('active', s.id === id));

const confettiRoot = document.querySelector('.confetti');
if (confettiRoot) {
  for (let n = 0; n < 8; n += 1) {
    confettiRoot.appendChild(document.createElement('i'));
  }
}

const memories = [
  {
    label: 'MEMORY 01 / 03',
    caption: 'the way you smile in every photo — i hope you know it lights up the room.',
    image: 'images/memory-01.jpg.jpeg',
  },
  {
    label: 'MEMORY 02 / 03',
    caption: 'every silly snapshot still feels like sunshine in my pocket.',
    image: 'images/memory-02.jpg.jpeg',
  },
  {
    label: 'MEMORY 03 / 03',
    caption: 'meri jadugar ❤️',
    image: 'images/memory-03-portrait.jpg',
  },
];

const wishTexts = [
  'Here’s to every soft, silly, beautiful thing ahead.',
  'You make ordinary days feel golden.',
  'May this year be kinder than the last — full of good food, better naps, and love.',
];

let albumIndex = 0;
let pickedWishes = 0;

document.querySelector('#open-gift')?.addEventListener('click', () => show('surprise-screen'));

const seal = document.querySelector('#open-seal');
seal?.addEventListener('click', () => show('cake-screen'));

const candles = [...document.querySelectorAll('#cake-screen .candle')];
const controls = [...document.querySelectorAll('[data-candle]')];
const cakeHint = document.querySelector('#cake-hint');
const birthdayCake = document.querySelector('#birthday-cake');

function allCandlesLit() {
  return candles.every((c) => c.classList.contains('lit'));
}

function light(i) {
  candles[i].classList.toggle('lit');
  const lit = candles[i].classList.contains('lit');
  controls[i].classList.toggle('selected', lit);
  controls[i].innerHTML = lit ? '✦ &nbsp;LIT' : `✧ &nbsp;CANDLE ${i + 1}`;

  if (allCandlesLit()) {
    cakeHint.innerHTML = '<em>now tap the cake to cut it</em> ✿';
    birthdayCake?.classList.add('is-ready');
  } else {
    cakeHint.textContent = 'tap each candle to light it up';
    birthdayCake?.classList.remove('is-ready');
  }
}

candles.forEach((c, i) => {
  c.addEventListener('click', (e) => {
    e.stopPropagation();
    light(i);
  });
});
controls.forEach((c, i) => c.addEventListener('click', () => light(i)));

function cutCake() {
  if (!allCandlesLit()) return;
  show('wish-made-screen');
  const cutCakeEl = document.querySelector('#wish-made-screen .cake--cut');
  if (cutCakeEl) {
    cutCakeEl.classList.remove('is-revealed');
    void cutCakeEl.offsetWidth;
    cutCakeEl.classList.add('is-revealed');
  }
  window.setTimeout(() => show('wish-screen'), 2200);
}

birthdayCake?.addEventListener('click', cutCake);
birthdayCake?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    cutCake();
  }
});

document.querySelector('#album-next')?.addEventListener('click', () => show('album-screen'));

const audio = document.querySelector('#birthday-song');
const play = document.querySelector('.play');
const progressBar = document.querySelector('.progress');
const progressFill = document.querySelector('.progress i');
const trackElapsed = document.querySelector('#track-elapsed');
const trackDuration = document.querySelector('#track-duration');

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function setPlaying(isPlaying) {
  if (!play) return;
  play.setAttribute('aria-pressed', String(isPlaying));
  play.setAttribute('aria-label', isPlaying ? 'Pause Good Luck Charm' : 'Play Good Luck Charm');
  play.textContent = isPlaying ? 'Ⅱ' : '▶';
}

function updateProgress() {
  if (!audio || !progressFill) return;
  const duration = audio.duration || 0;
  const current = audio.currentTime || 0;
  const pct = duration ? (current / duration) * 100 : 0;
  progressFill.style.width = `${pct}%`;
  if (trackElapsed) trackElapsed.textContent = formatTime(current);
  if (trackDuration) trackDuration.textContent = formatTime(duration);
}

function seekTo(clientX) {
  if (!audio || !progressBar || !Number.isFinite(audio.duration)) return;
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
  updateProgress();
}

play?.addEventListener('click', async () => {
  if (!audio) return;
  const isPlaying = play.getAttribute('aria-pressed') === 'true';
  if (isPlaying) {
    audio.pause();
    setPlaying(false);
    return;
  }
  try {
    await audio.play();
    setPlaying(true);
  } catch {
    setPlaying(false);
    if (trackDuration) trackDuration.textContent = '—';
  }
});

audio?.addEventListener('loadedmetadata', updateProgress);
audio?.addEventListener('timeupdate', updateProgress);
audio?.addEventListener('ended', () => {
  setPlaying(false);
  if (audio) audio.currentTime = 0;
  updateProgress();
});

progressBar?.addEventListener('click', (e) => seekTo(e.clientX));
progressBar?.addEventListener('keydown', (e) => {
  if (!audio || !Number.isFinite(audio.duration)) return;
  const step = e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0;
  if (!step) return;
  e.preventDefault();
  audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + step));
  updateProgress();
});

const polaroid = document.querySelector('.polaroid');
const photo = document.querySelector('.polaroid-photo');
const memoryLabel = document.querySelector('.memory-label');
const memoryCaption = document.querySelector('.memory-caption');

function renderAlbum(i) {
  if (!polaroid || !photo) return;
  polaroid.classList.add('is-changing');
  window.setTimeout(() => {
    albumIndex = (i + memories.length) % memories.length;
    const memory = memories[albumIndex];
    photo.dataset.index = String(albumIndex);
    photo.style.backgroundImage = memory.image ? `url('${memory.image}')` : '';
    if (memoryLabel) memoryLabel.textContent = memory.label;
    if (memoryCaption) memoryCaption.textContent = memory.caption;
    polaroid.classList.remove('is-changing');
  }, 220);
}

document.querySelector('#album-prev')?.addEventListener('click', () => renderAlbum(albumIndex - 1));
document.querySelector('#album-next-slide')?.addEventListener('click', () => renderAlbum(albumIndex + 1));
renderAlbum(0);

document.querySelector('#to-wishes')?.addEventListener('click', () => show('wishes-screen'));

document.querySelectorAll('.pick[data-wish]').forEach((card) => {
  card.addEventListener('click', () => {
    if (card.classList.contains('picked')) return;
    const i = Number(card.dataset.wish);
    const art = card.querySelector('.flower-art');
    card.classList.add('picked');
    card.innerHTML = `${art ? art.outerHTML : ''}<strong>${wishTexts[i]}</strong>`;
    pickedWishes += 1;
    if (pickedWishes >= 3) {
      document.querySelector('#to-letter-intro')?.classList.remove('hidden');
    }
  });
});

document.querySelector('#to-letter-intro')?.addEventListener('click', () => show('letter-intro-screen'));
document.querySelector('#open-letter')?.addEventListener('click', () => show('final-screen'));

function resetExperience() {
  candles.forEach((c, i) => {
    c.classList.toggle('lit', false);
    controls[i].classList.toggle('selected', false);
    controls[i].innerHTML = `✧ &nbsp;CANDLE ${i + 1}`;
  });
  cakeHint.textContent = 'tap each candle to light it up';
  birthdayCake?.classList.remove('is-ready');

  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
  setPlaying(false);
  updateProgress();

  albumIndex = 0;
  renderAlbum(0);

  pickedWishes = 0;
  document.querySelector('#to-letter-intro')?.classList.add('hidden');
  const flowerMarkup = [
    '<svg class="flower-art" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="14" fill="#f5aac8"/><circle cx="40" cy="22" r="12" fill="#f8bdd4"/><circle cx="54" cy="32" r="12" fill="#f8bdd4"/><circle cx="50" cy="50" r="12" fill="#f8bdd4"/><circle cx="30" cy="50" r="12" fill="#f8bdd4"/><circle cx="26" cy="32" r="12" fill="#f8bdd4"/></svg>',
    '<svg class="flower-art" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="38" r="16" fill="#ffd4a8"/><ellipse cx="40" cy="24" rx="14" ry="12" fill="#ffe0bc"/><ellipse cx="56" cy="36" rx="12" ry="14" fill="#ffe0bc"/><ellipse cx="48" cy="54" rx="14" ry="12" fill="#ffe0bc"/><ellipse cx="32" cy="54" rx="14" ry="12" fill="#ffe0bc"/><ellipse cx="24" cy="36" rx="12" ry="14" fill="#ffe0bc"/></svg>',
    '<svg class="flower-art" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="10" fill="#c9b6ff"/><ellipse cx="40" cy="22" rx="8" ry="14" fill="#ddd0ff"/><ellipse cx="56" cy="34" rx="8" ry="14" fill="#ddd0ff" transform="rotate(72 40 40)"/><ellipse cx="48" cy="56" rx="8" ry="14" fill="#ddd0ff" transform="rotate(144 40 40)"/><ellipse cx="32" cy="56" rx="8" ry="14" fill="#ddd0ff" transform="rotate(216 40 40)"/><ellipse cx="24" cy="34" rx="8" ry="14" fill="#ddd0ff" transform="rotate(288 40 40)"/></svg>',
  ];
  document.querySelectorAll('.pick[data-wish]').forEach((card, i) => {
    card.classList.remove('picked');
    card.innerHTML = `${flowerMarkup[i]}<span class="pick-label">PICK ME</span>`;
  });

  show('gift-screen');
}

document.querySelector('#restart')?.addEventListener('click', resetExperience);

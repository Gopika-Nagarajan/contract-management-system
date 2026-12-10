const defaultData = {
  name: "Gopika",
  // Default to an upcoming date in 2026
  date: "2026-08-25",
  message: "May your upcoming year sparkle with endless joy, deep peace, thriving health, and extraordinary breakthroughs! May all your secret wishes blossom into reality.",
  sender: "With love & warm hugs ❤️",
  theme: "theme-rosegold"
};

let currentData = { ...defaultData };
let isAudioMuted = false;
let audioCtx = null;
let countdownInterval = null;
let isCandleLit = true;

// --- Sound Synthesizer (Web Audio API) ---
function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Play pleasant chimes / sparkles
function playSparkleSound() {
  if (isAudioMuted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
  freqs.forEach((freq, index) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + index * 0.06);
    
    gain.gain.setValueAtTime(0.12, now + index * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.06 + 0.5);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + index * 0.06);
    osc.stop(now + index * 0.06 + 0.5);
  });
}

// Play birthday chime / melody sequence
function playBirthdayMelody() {
  if (isAudioMuted || !audioCtx) return;
  
  // Happy Birthday notes (Note, Duration in sec)
  const notes = [
    { f: 261.63, d: 0.3 }, // C4
    { f: 261.63, d: 0.3 }, // C4
    { f: 293.66, d: 0.6 }, // D4
    { f: 261.63, d: 0.6 }, // C4
    { f: 349.23, d: 0.6 }, // F4
    { f: 329.63, d: 1.1 }, // E4
    
    { f: 261.63, d: 0.3 }, // C4
    { f: 261.63, d: 0.3 }, // C4
    { f: 293.66, d: 0.6 }, // D4
    { f: 261.63, d: 0.6 }, // C4
    { f: 392.00, d: 0.6 }, // G4
    { f: 349.23, d: 1.1 }, // F4
    
    { f: 261.63, d: 0.3 }, // C4
    { f: 261.63, d: 0.3 }, // C4
    { f: 523.25, d: 0.6 }, // C5
    { f: 440.00, d: 0.6 }, // A4
    { f: 349.23, d: 0.6 }, // F4
    { f: 329.63, d: 0.6 }, // E4
    { f: 293.66, d: 0.8 }, // D4

    { f: 466.16, d: 0.3 }, // Bb4
    { f: 466.16, d: 0.3 }, // Bb4
    { f: 440.00, d: 0.6 }, // A4
    { f: 349.23, d: 0.6 }, // F4
    { f: 392.00, d: 0.6 }, // G4
    { f: 349.23, d: 1.4 }, // F4
  ];

  let timeCursor = audioCtx.currentTime + 0.1;

  notes.forEach((note) => {
    const osc = audioCtx.createOscillator();
    const oscHarmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    oscHarmonic.type = 'sine';
    
    osc.frequency.setValueAtTime(note.f, timeCursor);
    oscHarmonic.frequency.setValueAtTime(note.f * 2, timeCursor);

    gain.gain.setValueAtTime(0.18, timeCursor);
    gain.gain.exponentialRampToValueAtTime(0.001, timeCursor + note.d);

    osc.connect(gain);
    oscHarmonic.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(timeCursor);
    oscHarmonic.start(timeCursor);

    osc.stop(timeCursor + note.d);
    oscHarmonic.stop(timeCursor + note.d);

    timeCursor += note.d + 0.05;
  });
}

function playBlowSound() {
  if (isAudioMuted || !audioCtx) return;
  // White noise puff + chime
  const bufferSize = audioCtx.sampleRate * 0.4;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.4);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  noise.start();
  noise.stop(audioCtx.currentTime + 0.4);

  setTimeout(playSparkleSound, 200);
}

// --- Background Stars Canvas ---
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let stars = [];

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  stars = [];
  const starCount = Math.floor((bgCanvas.width * bgCanvas.height) / 8000);
  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      radius: Math.random() * 1.6 + 0.4,
      alpha: Math.random(),
      speed: Math.random() * 0.02 + 0.005,
      direction: Math.random() > 0.5 ? 1 : -1
    });
  }
}

function animateBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  stars.forEach((star) => {
    star.alpha += star.speed * star.direction;
    if (star.alpha <= 0.1) {
      star.alpha = 0.1;
      star.direction = 1;
    } else if (star.alpha >= 0.95) {
      star.alpha = 0.95;
      star.direction = -1;
    }
    bgCtx.beginPath();
    bgCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
    bgCtx.shadowBlur = 4;
    bgCtx.shadowColor = '#ffffff';
    bgCtx.fill();
  });
  requestAnimationFrame(animateBg);
}

// --- Confetti & Fireworks Canvas Engine ---
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiParticles = [];
let fireworks = [];

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
  resizeBg();
  resizeConfetti();
});

class Confetti {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 9 + 5;
    this.speedX = (Math.random() - 0.5) * 16;
    this.speedY = (Math.random() - 1.6) * 14;
    this.gravity = 0.28;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = (Math.random() - 0.5) * 14;
    this.colors = ['#ff4d8d', '#ffd166', '#4deeea', '#b845ff', '#ffffff', '#ff9a62', '#10b981'];
    this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
    this.shape = Math.random() > 0.4 ? 'rect' : 'circle';
    this.opacity = 1;
    this.decay = Math.random() * 0.008 + 0.004;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.speedY += this.gravity;
    this.speedX *= 0.98;
    this.rotation += this.rotationSpeed;
    this.opacity -= this.decay;
  }

  draw() {
    confettiCtx.save();
    confettiCtx.translate(this.x, this.y);
    confettiCtx.rotate((this.rotation * Math.PI) / 180);
    confettiCtx.globalAlpha = Math.max(0, this.opacity);
    confettiCtx.fillStyle = this.color;
    confettiCtx.shadowBlur = 6;
    confettiCtx.shadowColor = this.color;

    if (this.shape === 'rect') {
      confettiCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
    } else {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      confettiCtx.fill();
    }
    confettiCtx.restore();
  }
}

function triggerConfettiBurst(x, y, count = 100) {
  for (let i = 0; i < count; i++) {
    confettiParticles.push(new Confetti(x || window.innerWidth / 2, y || window.innerHeight / 2));
  }
}

function launchFireworksDisplay() {
  const bursts = [
    { x: window.innerWidth * 0.25, y: window.innerHeight * 0.35, delay: 0 },
    { x: window.innerWidth * 0.75, y: window.innerHeight * 0.3, delay: 250 },
    { x: window.innerWidth * 0.5, y: window.innerHeight * 0.25, delay: 500 },
    { x: window.innerWidth * 0.35, y: window.innerHeight * 0.45, delay: 850 },
    { x: window.innerWidth * 0.65, y: window.innerHeight * 0.4, delay: 1100 }
  ];

  bursts.forEach(({ x, y, delay }) => {
    setTimeout(() => {
      triggerConfettiBurst(x, y, 70);
      playSparkleSound();
    }, delay);
  });
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.update();
    p.draw();
    if (p.opacity <= 0 || p.y > confettiCanvas.height + 50) {
      confettiParticles.splice(i, 1);
    }
  }
  requestAnimationFrame(animateConfetti);
}

// --- Zodiac Sign Finder ---
function getZodiacSign(day, month) {
  const zodiac = [
    { sign: "♑ Capricorn", endDay: 19, month: 1 },
    { sign: "♒ Aquarius", endDay: 18, month: 2 },
    { sign: "♓ Pisces", endDay: 20, month: 3 },
    { sign: "♈ Aries", endDay: 19, month: 4 },
    { sign: "♉ Taurus", endDay: 20, month: 5 },
    { sign: "♊ Gemini", endDay: 20, month: 6 },
    { sign: "♋ Cancer", endDay: 22, month: 7 },
    { sign: "♌ Leo", endDay: 22, month: 8 },
    { sign: "♍ Virgo", endDay: 22, month: 9 },
    { sign: "♎ Libra", endDay: 22, month: 10 },
    { sign: "♏ Scorpio", endDay: 21, month: 11 },
    { sign: "♐ Sagittarius", endDay: 21, month: 12 },
    { sign: "♑ Capricorn", endDay: 31, month: 12 }
  ];
  for (const z of zodiac) {
    if (month === z.month && day <= z.endDay) return z.sign;
  }
  return zodiac[month % 12].sign;
}

// --- Date Formatting & Countdown Logic ---
function updateDateDisplayAndCountdown() {
  const targetDateObj = new Date(currentData.date + 'T00:00:00');
  
  // Format Date String nicely
  const options = { month: 'long', day: 'numeric', year: 'numeric' };
  const formattedDate = targetDateObj.toLocaleDateString(undefined, options);
  
  document.getElementById('revealed-date-text').textContent = formattedDate;
  document.getElementById('revealed-name').textContent = currentData.name || 'Friend';
  document.getElementById('recipient-heading').textContent = `${currentData.name}'s Special Day!`;
  document.getElementById('revealed-message').textContent = currentData.message;
  document.getElementById('revealed-sender').innerHTML = `With all the love in the world, <br /><strong>${currentData.sender}</strong>`;

  const birthDay = targetDateObj.getDate();
  const birthMonth = targetDateObj.getMonth() + 1;
  document.getElementById('zodiac-badge').textContent = getZodiacSign(birthDay, birthMonth);

  // Countdown timer calculations
  if (countdownInterval) clearInterval(countdownInterval);

  function calculateCountdown() {
    const now = new Date();
    // Get target date for this year or next year
    let target = new Date(now.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate(), 0, 0, 0);

    // If today is past the birthday for current year, target next year
    if (now.getTime() > target.getTime() + (24 * 60 * 60 * 1000)) {
      target = new Date(now.getFullYear() + 1, targetDateObj.getMonth(), targetDateObj.getDate(), 0, 0, 0);
    }

    const diff = target.getTime() - now.getTime();

    if (diff <= 0 && diff > -86400000) {
      // It's Today!
      document.getElementById('days').textContent = '00';
      document.getElementById('hours').textContent = '00';
      document.getElementById('minutes').textContent = '00';
      document.getElementById('seconds').textContent = '00';
      document.getElementById('badge-subtitle').textContent = "🎉 IT IS TODAY! HAPPY BIRTHDAY! 🎉";
      return;
    }

    const days = Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    const hours = Math.max(0, Math.floor((diff / (1000 * 60 * 60)) % 24));
    const minutes = Math.max(0, Math.floor((diff / 1000 / 60) % 60));
    const seconds = Math.max(0, Math.floor((diff / 1000) % 60));

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
  }

  calculateCountdown();
  countdownInterval = setInterval(calculateCountdown, 1000);
}

// --- Screen Switching & Reveal Event ---
function revealBirthday() {
  initAudio();
  const giftBox = document.getElementById('gift-box');
  giftBox.classList.add('open');

  playSparkleSound();
  triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, 80);

  setTimeout(() => {
    document.getElementById('countdown-section').classList.remove('active');
    document.getElementById('reveal-section').classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    launchFireworksDisplay();
    playBirthdayMelody();
  }, 700);
}

function showCountdownScreen() {
  document.getElementById('reveal-section').classList.remove('active');
  document.getElementById('countdown-section').classList.add('active');
  const giftBox = document.getElementById('gift-box');
  giftBox.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Interactive Cake Candle ---
function blowCandle() {
  if (!isCandleLit) return;
  initAudio();
  isCandleLit = false;
  const candle = document.querySelector('.candle');
  candle.classList.add('blown-out');
  
  playBlowSound();
  triggerConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.45, 60);

  const wishMsg = document.getElementById('wish-granted-msg');
  wishMsg.classList.remove('hidden');
  wishMsg.style.opacity = '1';

  const blowBtn = document.getElementById('blow-candle-btn');
  blowBtn.textContent = '✨ Wish Made! Relight Candle? ✨';
  blowBtn.onclick = relightCandle;
}

function relightCandle() {
  initAudio();
  isCandleLit = true;
  const candle = document.querySelector('.candle');
  candle.classList.remove('blown-out');

  playSparkleSound();
  const wishMsg = document.getElementById('wish-granted-msg');
  wishMsg.classList.add('hidden');

  const blowBtn = document.getElementById('blow-candle-btn');
  blowBtn.textContent = '💨 Blow Out the Candle & Make a Wish!';
  blowBtn.onclick = blowCandle;
}

// --- URL Hash Encoding & Decoding ---
function loadDataFromUrl() {
  const hash = window.location.hash.substring(1);
  if (!hash) return;
  try {
    const params = new URLSearchParams(hash);
    if (params.get('name')) currentData.name = decodeURIComponent(params.get('name'));
    if (params.get('date')) currentData.date = decodeURIComponent(params.get('date'));
    if (params.get('msg')) currentData.message = decodeURIComponent(params.get('msg'));
    if (params.get('sender')) currentData.sender = decodeURIComponent(params.get('sender'));
    if (params.get('theme')) currentData.theme = decodeURIComponent(params.get('theme'));

    applyTheme(currentData.theme);
  } catch (e) {
    console.error("Error parsing URL hash:", e);
  }
}

function generateShareUrl() {
  const params = new URLSearchParams({
    name: currentData.name,
    date: currentData.date,
    msg: currentData.message,
    sender: currentData.sender,
    theme: currentData.theme
  });
  return `${window.location.origin}${window.location.pathname}#${params.toString()}`;
}

function applyTheme(themeName) {
  document.body.className = '';
  document.body.classList.add(themeName || 'theme-rosegold');
}

// --- Modal & Toast Handlers ---
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

function setupModal() {
  const modal = document.getElementById('customize-modal');
  const openBtn = document.getElementById('customize-btn');
  const closeBtn = document.getElementById('close-modal-btn');
  const form = document.getElementById('customize-form');
  const copyBtn = document.getElementById('copy-link-btn');

  function openModal() {
    initAudio();
    document.getElementById('input-name').value = currentData.name;
    document.getElementById('input-date').value = currentData.date;
    document.getElementById('input-message').value = currentData.message;
    document.getElementById('input-sender').value = currentData.sender;
    document.getElementById('input-theme').value = currentData.theme;
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    currentData.name = document.getElementById('input-name').value.trim() || 'Friend';
    currentData.date = document.getElementById('input-date').value || defaultData.date;
    currentData.message = document.getElementById('input-message').value.trim() || defaultData.message;
    currentData.sender = document.getElementById('input-sender').value.trim() || defaultData.sender;
    currentData.theme = document.getElementById('input-theme').value;

    applyTheme(currentData.theme);
    updateDateDisplayAndCountdown();
    closeModal();
    showToast('✨ Birthday card updated successfully!');
    playSparkleSound();
  });

  copyBtn.addEventListener('click', () => {
    // Sync current values first
    currentData.name = document.getElementById('input-name').value.trim() || 'Friend';
    currentData.date = document.getElementById('input-date').value || defaultData.date;
    currentData.message = document.getElementById('input-message').value.trim() || defaultData.message;
    currentData.sender = document.getElementById('input-sender').value.trim() || defaultData.sender;
    currentData.theme = document.getElementById('input-theme').value;

    const url = generateShareUrl();
    navigator.clipboard.writeText(url).then(() => {
      showToast('🔗 Shareable link copied to clipboard!');
      playSparkleSound();
    }).catch(() => {
      prompt('Copy this personalized link:', url);
    });
  });
}

// --- Setup Event Listeners ---
function setupEventListeners() {
  document.getElementById('gift-box').addEventListener('click', revealBirthday);
  document.getElementById('reveal-btn').addEventListener('click', revealBirthday);
  document.getElementById('back-to-timer-btn').addEventListener('click', showCountdownScreen);
  document.getElementById('replay-fireworks-btn').addEventListener('click', () => {
    initAudio();
    launchFireworksDisplay();
    playBirthdayMelody();
  });

  document.getElementById('share-this-btn').addEventListener('click', () => {
    const url = generateShareUrl();
    navigator.clipboard.writeText(url).then(() => {
      showToast('💌 Birthday card link copied to clipboard!');
      playSparkleSound();
    }).catch(() => {
      prompt('Copy this link to send:', url);
    });
  });

  document.getElementById('interactive-cake').addEventListener('click', blowCandle);
  document.getElementById('blow-candle-btn').addEventListener('click', blowCandle);

  // Sound Button Toggle
  const soundBtn = document.getElementById('sound-btn');
  soundBtn.addEventListener('click', () => {
    initAudio();
    isAudioMuted = !isAudioMuted;
    if (isAudioMuted) {
      soundBtn.innerHTML = '<span class="btn-icon">🔇</span><span class="btn-text">Sound: OFF</span>';
    } else {
      soundBtn.innerHTML = '<span class="btn-icon">🔊</span><span class="btn-text">Sound: ON</span>';
      playSparkleSound();
    }
  });

  // Enable audio context on any first document click
  document.body.addEventListener('click', () => initAudio(), { once: true });
}

// --- Initialization ---
function init() {
  resizeBg();
  resizeConfetti();
  animateBg();
  animateConfetti();

  loadDataFromUrl();
  updateDateDisplayAndCountdown();
  setupModal();
  setupEventListeners();
}

window.addEventListener('DOMContentLoaded', init);
// =========================================
// 1. DOM Element References
// =========================================
const giftBox = document.getElementById("gift-box");
const giftStage = document.getElementById("gift-stage");
const messageCard = document.getElementById("message-card");
const instructionText = document.getElementById("instruction-text");
const replayBtn = document.getElementById("replay-btn");
const surprisePhoto = document.getElementById("surprise-photo");
const photoFallback = document.getElementById("photo-fallback");
const starsContainer = document.getElementById("stars-container");
const snowContainer = document.getElementById("snow-container");
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

const musicToggleBtn = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const musicLabel = document.getElementById("music-label");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let isOpened = false;
let confettiParticles = [];
let animationFrameId = null;
let revealTimeoutId = null;

// =========================================
// 2. Graceful Handling for Missing Photo
// =========================================
surprisePhoto.addEventListener("error", () => {
  surprisePhoto.hidden = true;
  photoFallback.hidden = false;
});

surprisePhoto.addEventListener("load", () => {
  surprisePhoto.hidden = false;
  photoFallback.hidden = true;
});

// =========================================
// 3. Create Twinkling Stars
// =========================================
function createStars(count = 65) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const star = document.createElement("div");
    star.classList.add("star");

    const size = Math.random() * 3 + 1;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 75}%`;
    star.style.setProperty("--duration", `${Math.random() * 3 + 2}s`);
    star.style.setProperty("--delay", `${Math.random() * 4}s`);

    fragment.appendChild(star);
  }
  starsContainer.appendChild(fragment);
}

// =========================================
// 4. Create Falling Snowflakes
// =========================================
function createSnowflakes(count = 45) {
  if (prefersReducedMotion) return;

  const symbols = ["❄", "❅", "❆", "•"];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const flake = document.createElement("div");
    flake.classList.add("snowflake");
    flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty("--size", `${Math.random() * 0.9 + 0.6}rem`);
    flake.style.setProperty("--opacity", `${Math.random() * 0.6 + 0.3}`);
    flake.style.setProperty("--duration", `${Math.random() * 7 + 6}s`);
    flake.style.setProperty("--delay", `${Math.random() * 8}s`);
    flake.style.setProperty("--drift", `${Math.random() * 60 - 30}px`);

    fragment.appendChild(flake);
  }
  snowContainer.appendChild(fragment);
}

// =========================================
// 5. Confetti & Golden Sparkle Burst (Canvas)
// =========================================
function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(originX, originY) {
  if (prefersReducedMotion) return;

  const colors = ["#d62828", "#f5c542", "#2d8a56", "#ffffff", "#ff6b6b", "#ffe382"];
  const particleCount = 150;

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 9.5 + 4;
    const isStar = Math.random() < 0.25;

    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6.5,
      size: isStar ? Math.random() * 5 + 4 : Math.random() * 8 + 4,
      color: isStar ? "#ffe382" : colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5,
      gravity: 0.2,
      opacity: 1,
      shape: isStar ? "star" : "rect",
    });
  }

  if (!animationFrameId) {
    animateConfetti();
  }
}

function drawStarShape(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    ctx.lineTo(
      x + Math.cos(angle + Math.PI / 4) * (radius * 0.35),
      y + Math.sin(angle + Math.PI / 4) * (radius * 0.35)
    );
  }
  ctx.closePath();
  ctx.fill();
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.99;
    p.rotation += p.rotationSpeed;
    p.opacity -= 0.008;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = Math.max(p.opacity, 0);

    if (p.shape === "star") {
      drawStarShape(0, 0, p.size, p.color);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    }

    ctx.restore();

    if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
      confettiParticles.splice(i, 1);
    }
  }

  if (confettiParticles.length > 0) {
    animationFrameId = requestAnimationFrame(animateConfetti);
  } else {
    animationFrameId = null;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

// =========================================
// 6. Stage Transitions: Open & Replay Gift
// =========================================
function openGift() {
  if (isOpened) return;
  isOpened = true;

  // Measure gift box center for confetti origin
  const rect = giftBox.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  giftBox.classList.remove("wiggling");
  giftBox.classList.add("opened");
  instructionText.style.opacity = "0";

  // Automatically start background music when gift is opened
  if (!musicPlaying) {
    startMusic();
  }

  // Trigger golden particles, stars & confetti burst
  launchConfetti(originX, originY);

  // Smoothly transition from gift box to Photo Reveal card
  clearTimeout(revealTimeoutId);
  const delay = prefersReducedMotion ? 50 : 750;

  revealTimeoutId = setTimeout(() => {
    giftStage.style.display = "none";
    messageCard.hidden = false;
    requestAnimationFrame(() => {
      messageCard.classList.add("visible");
    });
  }, delay);
}

function replaySurprise() {
  isOpened = false;
  clearTimeout(revealTimeoutId);

  messageCard.classList.remove("visible");

  const delay = prefersReducedMotion ? 20 : 350;
  revealTimeoutId = setTimeout(() => {
    messageCard.hidden = true;
    giftStage.style.display = "flex";
    giftBox.classList.remove("opened");
    giftBox.classList.add("wiggling");
    instructionText.style.opacity = "1";
  }, delay);
}

giftBox.addEventListener("click", openGift);
replayBtn.addEventListener("click", replaySurprise);

// =========================================
// 7. Background Music Toggle (Web Audio API)
// =========================================
let audioCtx = null;
let musicPlaying = false;
let melodyTimer = null;

// Jingle Bells chorus notes (frequency in Hz, duration in seconds)
const jingleBells = [
  [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
  [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
  [659.25, 0.25], [783.99, 0.25], [523.25, 0.35], [587.33, 0.15], [659.25, 0.8],
  [698.46, 0.25], [698.46, 0.25], [698.46, 0.35], [698.46, 0.15],
  [698.46, 0.25], [659.25, 0.25], [659.25, 0.25], [659.25, 0.15], [659.25, 0.15],
  [659.25, 0.25], [587.33, 0.25], [587.33, 0.25], [659.25, 0.25], [587.33, 0.5], [783.99, 0.5]
];

function playMelodyLoop() {
  if (!musicPlaying || !audioCtx) return;

  let currentTime = audioCtx.currentTime;
  jingleBells.forEach(([freq, dur]) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, currentTime);

    gain.gain.setValueAtTime(0.08, currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, currentTime + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(currentTime);
    osc.stop(currentTime + dur);

    currentTime += dur + 0.04;
  });

  const totalMs = (currentTime - audioCtx.currentTime) * 1000;
  melodyTimer = setTimeout(playMelodyLoop, totalMs + 300);
}

function startMusic() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  musicPlaying = true;
  musicToggleBtn.setAttribute("aria-pressed", "true");
  musicIcon.textContent = "🔊";
  musicLabel.textContent = "Mute Music";
  playMelodyLoop();
}

function pauseMusic() {
  musicPlaying = false;
  musicToggleBtn.setAttribute("aria-pressed", "false");
  musicIcon.textContent = "🔇";
  musicLabel.textContent = "Play Music";
  clearTimeout(melodyTimer);
}

musicToggleBtn.addEventListener("click", () => {
  if (!musicPlaying) {
    startMusic();
  } else {
    pauseMusic();
  }
});

// =========================================
// 8. Initialize Background Animations
// =========================================
createStars();
createSnowflakes();
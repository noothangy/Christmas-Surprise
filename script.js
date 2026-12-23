// =========================================
// 1. DOM Element References
// =========================================
const giftBox = document.getElementById("gift-box");
const giftStage = document.getElementById("gift-stage");
const messageCard = document.getElementById("message-card");
const instructionText = document.getElementById("instruction-text");
const replayBtn = document.getElementById("replay-btn");
const starsContainer = document.getElementById("stars-container");
const snowContainer = document.getElementById("snow-container");
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

const musicToggleBtn = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const musicLabel = document.getElementById("music-label");

let isOpened = false;
let confettiParticles = [];
let animationFrameId = null;

// =========================================
// 2. Create Twinkling Stars
// =========================================
function createStars(count = 65) {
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

    starsContainer.appendChild(star);
  }
}

// =========================================
// 3. Create Falling Snowflakes
// =========================================
function createSnowflakes(count = 45) {
  const symbols = ["❄", "❅", "❆", "•"];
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

    snowContainer.appendChild(flake);
  }
}

// =========================================
// 4. Confetti Burst Animation (Canvas)
// =========================================
function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(originX, originY) {
  const colors = ["#d62828", "#f5c542", "#2d8a56", "#ffffff", "#ff6b6b", "#ffe382"];
  const particleCount = 140;

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 9 + 4;
    confettiParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 10 - 5,
      gravity: 0.22,
      opacity: 1,
    });
  }

  if (!animationFrameId) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiParticles.forEach((p, index) => {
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
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    ctx.restore();

    if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
      confettiParticles.splice(index, 1);
    }
  });

  if (confettiParticles.length > 0) {
    animationFrameId = requestAnimationFrame(animateConfetti);
  } else {
    animationFrameId = null;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

// =========================================
// 5. Open & Replay Gift Box Interactions
// =========================================
function openGift() {
  if (isOpened) return;
  isOpened = true;

  // Calculate center of gift box for confetti burst
  const rect = giftBox.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  giftBox.classList.remove("wiggling");
  giftBox.classList.add("opened");
  instructionText.style.opacity = "0";

  // Burst confetti
  launchConfetti(originX, originY);

  // Hide gift stage and reveal greeting card smoothly
  setTimeout(() => {
    giftStage.style.display = "none";
    messageCard.hidden = false;
    // Allow browser to paint hidden=false before adding visible class
    requestAnimationFrame(() => {
      messageCard.classList.add("visible");
    });
  }, 650);
}

function replaySurprise() {
  isOpened = false;

  // Hide message card
  messageCard.classList.remove("visible");
  setTimeout(() => {
    messageCard.hidden = true;

    // Reset and show gift box
    giftStage.style.display = "flex";
    giftBox.classList.remove("opened");
    giftBox.classList.add("wiggling");
    instructionText.style.opacity = "1";
  }, 350);
}

giftBox.addEventListener("click", openGift);
replayBtn.addEventListener("click", replaySurprise);

// =========================================
// 6. Optional Christmas Melody (Web Audio API)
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

musicToggleBtn.addEventListener("click", () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  musicPlaying = !musicPlaying;
  if (musicPlaying) {
    musicIcon.textContent = "🔊";
    musicLabel.textContent = "Mute Music";
    playMelodyLoop();
  } else {
    musicIcon.textContent = "🔇";
    musicLabel.textContent = "Play Music";
    clearTimeout(melodyTimer);
  }
});

// Initialize background animations on page load
createStars();
createSnowflakes();
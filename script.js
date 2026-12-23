/* =========================================================
   EASY CUSTOMIZATION — EDIT THESE SETTINGS FIRST
   ========================================================= */
const CONFIG = {
  MEDIA_TYPE: "video",      // Change to "image" if using assets/eyes.jpg
  COLS_DESKTOP: 110,        // Matches Video 2 (110 ASCII columns)
  COLS_MOBILE: 64,          // Crisp & readable on phones
  INTRO_SECONDS: 5.0,       // 5-second random cell "draw-in" reveal
  RAMP: " .:-=+*#%@",       // Dark -> Bright character ramp
  BG_COLOR: "#050514",      // Deep midnight navy
  INK_COLOR: "#f0dccd",     // Warm skin-tone / champagne ink
};

/* =========================================================
   1. ASCII EYES ENGINE (HTML5 Canvas)
   ========================================================= */
const canvas = document.getElementById("ascii-canvas");
const ctx = canvas.getContext("2d");
const videoEl = document.getElementById("eyes-video");
const imageEl = document.getElementById("eyes-image");
const replayBtn = document.getElementById("replay-ascii");

const offCanvas = document.createElement("canvas");
const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

let cols = window.innerWidth < 640 ? CONFIG.COLS_MOBILE : CONFIG.COLS_DESKTOP;
let rows = 42;
let appearMatrix = [];
let startTime = performance.now();
let mediaReady = false;

function initGrid(aspectRatio) {
  cols = window.innerWidth < 640 ? CONFIG.COLS_MOBILE : CONFIG.COLS_DESKTOP;
  rows = Math.max(24, Math.round(cols * aspectRatio * 0.52));

  offCanvas.width = cols;
  offCanvas.height = rows;

  const charW = 8;
  const charH = 14;
  canvas.width = cols * charW;
  canvas.height = rows * charH;

  appearMatrix = new Float32Array(cols * rows);
  for (let i = 0; i < appearMatrix.length; i++) {
    appearMatrix[i] = Math.random();
  }
  startTime = performance.now();
}

function drawAsciiFrame(source) {
  offCtx.drawImage(source, 0, 0, cols, rows);
  const { data } = offCtx.getImageData(0, 0, cols, rows);

  const gray = new Float32Array(cols * rows);
  let minVal = 255;
  let maxVal = 0;

  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const g = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    gray[i] = g;
    if (g < minVal) minVal = g;
    if (g > maxVal) maxVal = g;
  }

  const range = Math.max(1, maxVal - minVal);
  const elapsed = (performance.now() - startTime) / 1000;
  const reveal = Math.min(1, elapsed / CONFIG.INTRO_SECONDS);

  const charW = canvas.width / cols;
  const charH = canvas.height / rows;

  ctx.fillStyle = CONFIG.BG_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = CONFIG.INK_COLOR;
  ctx.font = `${Math.floor(charH * 0.95)}px "JetBrains Mono", monospace`;
  ctx.textBaseline = "top";

  const rampLen = CONFIG.RAMP.length - 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (appearMatrix[idx] > reveal) continue;

      const norm = (gray[idx] - minVal) / range;
      const charIdx = Math.min(rampLen, Math.max(0, Math.floor(norm * rampLen)));
      if (charIdx === 0) continue;

      ctx.fillText(CONFIG.RAMP[charIdx], c * charW, r * charH);
    }
  }
}

function drawPlaceholder() {
  canvas.width = 760;
  canvas.height = 300;
  ctx.fillStyle = CONFIG.BG_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = CONFIG.INK_COLOR;
  ctx.font = '16px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText(
    "Add assets/eyes.mp4 (or assets/eyes.jpg) to see her eyes in ASCII",
    canvas.width / 2,
    canvas.height / 2
  );
}

function animate() {
  if (mediaReady) {
    const source = CONFIG.MEDIA_TYPE === "video" ? videoEl : imageEl;
    drawAsciiFrame(source);
  }
  requestAnimationFrame(animate);
}

function startMedia() {
  if (CONFIG.MEDIA_TYPE === "video") {
    videoEl.addEventListener("loadedmetadata", () => {
      initGrid(videoEl.videoHeight / videoEl.videoWidth);
      videoEl.play().catch(() => {});
      mediaReady = true;
    });
    videoEl.addEventListener("error", drawPlaceholder);
    videoEl.load();
  } else {
    imageEl.onload = () => {
      initGrid(imageEl.naturalHeight / imageEl.naturalWidth);
      mediaReady = true;
    };
    imageEl.onerror = drawPlaceholder;
    if (imageEl.complete && imageEl.naturalWidth > 0) {
      imageEl.onload();
    }
  }
  animate();
}

replayBtn.addEventListener("click", () => {
  startTime = performance.now();
  if (CONFIG.MEDIA_TYPE === "video") {
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {});
  }
});

startMedia();

/* =========================================================
   2. ENTRY OVERLAY & MUSIC PLAYER
   ========================================================= */
const musicBtn = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const bgMusic = document.getElementById("bg-music");
const entryOverlay = document.getElementById("entry-overlay");
const enterBtn = document.getElementById("enter-btn");

musicBtn.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play().then(() => {
      musicBtn.classList.add("playing");
      musicLabel.textContent = "Pause Music";
    }).catch(() => {
      musicLabel.textContent = "Add assets/song.mp3";
    });
  } else {
    bgMusic.pause();
    musicBtn.classList.remove("playing");
    musicLabel.textContent = "Play Music";
  }
});

enterBtn.addEventListener("click", () => {
  bgMusic.play().then(() => {
    musicBtn.classList.add("playing");
    musicLabel.textContent = "Pause Music";
  }).catch(() => {});

  startTime = performance.now();
  if (CONFIG.MEDIA_TYPE === "video") {
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {});
  }

  entryOverlay.classList.add("hidden");
});

/* =========================================================
   3. UNLOCK LETTER ON "READ MY HEART" CLICK
   ========================================================= */
const readHeartBtn = document.getElementById("read-heart-btn");
const mainContent = document.getElementById("main-content");
const siteFooter = document.getElementById("site-footer");

readHeartBtn.addEventListener("click", () => {
  mainContent.classList.remove("locked");
  siteFooter.classList.remove("locked");

  requestAnimationFrame(() => {
    document.getElementById("letter").scrollIntoView({ behavior: "smooth" });
  });
});

/* =========================================================
   4. TAP-TO-REVEAL PROMISES & SCROLL ANIMATIONS
   ========================================================= */
document.querySelectorAll(".promise-card").forEach((card) => {
  card.addEventListener("click", () => card.classList.toggle("open"));
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* =========================================================
   5. UNIFIED HEARTS + STARDUST CANVAS
   ========================================================= */
const responseMsg = document.getElementById("response-msg");
const petalsCanvas = document.getElementById("petals-canvas");
const pCtx = petalsCanvas.getContext("2d");

let particles = [];
let sparkles = [];
let lastSparkleTime = 0;

function resizePetals() {
  petalsCanvas.width = window.innerWidth;
  petalsCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizePetals);
resizePetals();

function spawnHearts() {
  for (let i = 0; i < 45; i++) {
    particles.push({
      x: Math.random() * petalsCanvas.width,
      y: petalsCanvas.height + Math.random() * 120,
      size: 12 + Math.random() * 14,
      speedY: 1.2 + Math.random() * 2.2,
      drift: (Math.random() - 0.5) * 1.2,
      alpha: 0.9,
    });
  }
}

function addSparkle(x, y) {
  const now = performance.now();
  if (now - lastSparkleTime < 28) return;
  lastSparkleTime = now;

  for (let i = 0; i < 2; i++) {
    sparkles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.4 - Math.random() * 0.8,
      r: 1.2 + Math.random() * 2.2,
      alpha: 0.9,
    });
  }
}

window.addEventListener("mousemove", (e) => addSparkle(e.clientX, e.clientY));
window.addEventListener(
  "touchmove",
  (e) => {
    const t = e.touches[0];
    if (t) addSparkle(t.clientX, t.clientY);
  },
  { passive: true }
);
window.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    if (t) addSparkle(t.clientX, t.clientY);
  },
  { passive: true }
);

function animateCanvas() {
  pCtx.clearRect(0, 0, petalsCanvas.width, petalsCanvas.height);

  // Floating hearts
  particles = particles.filter((p) => p.alpha > 0.02);
  for (const p of particles) {
    p.y -= p.speedY;
    p.x += p.drift;
    p.alpha -= 0.004;
    pCtx.globalAlpha = p.alpha;
    pCtx.fillStyle = "#e5989b";
    pCtx.font = `${p.size}px serif`;
    pCtx.fillText("♥", p.x, p.y);
  }

  // Stardust sparkles
  sparkles = sparkles.filter((s) => s.alpha > 0.03);
  for (const s of sparkles) {
    s.x += s.vx;
    s.y += s.vy;
    s.alpha -= 0.022;
    pCtx.save();
    pCtx.globalAlpha = s.alpha;
    pCtx.fillStyle = "#f0dccd";
    pCtx.shadowColor = "#e5989b";
    pCtx.shadowBlur = 8;
    pCtx.beginPath();
    pCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.restore();
  }

  pCtx.globalAlpha = 1;
  requestAnimationFrame(animateCanvas);
}
animateCanvas();

document.getElementById("btn-time").addEventListener("click", () => {
  responseMsg.textContent =
    "Take all the time you need. I'm not going anywhere - I'll be right here waiting, loving you quietly.";
});

document.getElementById("btn-talk").addEventListener("click", () => {
  responseMsg.textContent =
    "Thank you for giving me a chance to hold your hand again. Text or call me whenever you're ready - I'm all yours.";
  spawnHearts();
});

/* =========================================================
   6. LIVE "EVERY SECOND WITH YOU" COUNTER
   ========================================================= */
const START_DATE = new Date("2025-02-19T09:25:50");

function updateCounter() {
  const diff = Math.max(0, Date.now() - START_DATE.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("c-days").textContent = days;
  document.getElementById("c-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("c-mins").textContent = String(mins).padStart(2, "0");
  document.getElementById("c-secs").textContent = String(secs).padStart(2, "0");
}
updateCounter();
setInterval(updateCounter, 1000);

/* =========================================================
   7. "HOLD MY HAND" 3-SECOND PRESS & HOLD
   ========================================================= */
const holdBtn = document.getElementById("hold-btn");
const ringProgress = document.getElementById("ring-progress");
const holdLabel = document.getElementById("hold-label");
const secretVow = document.getElementById("secret-vow");

const RING_CIRCUMFERENCE = 2 * Math.PI * 62; // 389.56
const HOLD_DURATION_MS = 3000;

let holdStart = 0;
let holdRaf = null;
let vowUnlocked = false;
let vibInterval = null;

function setRingProgress(pct) {
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - pct);
}

function startHold(e) {
  if (vowUnlocked) return;
  if (e.type === "touchstart") e.preventDefault();

  holdBtn.classList.add("holding");
  holdLabel.textContent = "Keep holding...";
  holdStart = performance.now();

  if (navigator.vibrate) {
    navigator.vibrate([90, 80, 90]);
    vibInterval = setInterval(() => navigator.vibrate([90, 80, 90]), 900);
  }

  function step(now) {
    const pct = Math.min(1, (now - holdStart) / HOLD_DURATION_MS);
    setRingProgress(pct);

    if (pct >= 1) {
      vowUnlocked = true;
      clearInterval(vibInterval);
      holdBtn.classList.remove("holding");
      holdBtn.classList.add("unlocked");
      holdLabel.textContent = "Always";
      secretVow.classList.add("revealed");
      if (navigator.vibrate) navigator.vibrate([140, 60, 220]);
      spawnHearts();
      return;
    }
    holdRaf = requestAnimationFrame(step);
  }
  holdRaf = requestAnimationFrame(step);
}

function cancelHold() {
  if (vowUnlocked) return;
  cancelAnimationFrame(holdRaf);
  clearInterval(vibInterval);
  holdBtn.classList.remove("holding");
  holdLabel.textContent = "Hold";
  setRingProgress(0);
}

holdBtn.addEventListener("mousedown", startHold);
holdBtn.addEventListener("mouseup", cancelHold);
holdBtn.addEventListener("mouseleave", cancelHold);
holdBtn.addEventListener("touchstart", startHold, { passive: false });
holdBtn.addEventListener("touchend", cancelHold);
holdBtn.addEventListener("touchcancel", cancelHold);
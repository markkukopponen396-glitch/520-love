const pageConfig = {
  name: "亲爱的",
  typedMessage: "在 5 月 20 日这一天，我想把所有温柔、偏爱和认真都送给你。",
};

const nameNodes = document.querySelectorAll("[data-name]");
const entryScreen = document.getElementById("entryScreen");
const entryForm = document.getElementById("entryForm");
const blessingNameInput = document.getElementById("blessingName");
const mainContent = document.getElementById("mainContent");

const canvas = document.getElementById("sparkles");
const ctx = canvas.getContext("2d");
const fallingLayer = document.getElementById("fallingLayer");
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const openGift = document.getElementById("openGift");
const closeSurprise = document.getElementById("closeSurprise");
const surprise = document.getElementById("surprise");
const sealButton = document.getElementById("sealButton");
const typedLine = document.getElementById("typedLine");
const coupons = document.querySelectorAll(".coupon");
const ribbonButtons = document.querySelectorAll("[data-ribbon]");
const momentCards = document.querySelectorAll("[data-moment]");
const drawNote = document.getElementById("drawNote");
const noteText = document.getElementById("noteText");
const starButtons = document.querySelectorAll("[data-star]");
const starMessage = document.getElementById("starMessage");
const checklistItems = document.querySelectorAll("[data-check]");
const loveScore = document.getElementById("loveScore");
const loveMeterFill = document.getElementById("loveMeterFill");
const timelineItems = document.querySelectorAll(".timeline-item");
const flowerCards = document.querySelectorAll("[data-flower]");
const flowerMeaning = document.getElementById("flowerMeaning");
const galaxyPage = document.getElementById("galaxyPage");
const closeGalaxy = document.getElementById("closeGalaxy");
const galaxyCanvas = document.getElementById("galaxyCanvas");
const galaxyCtx = galaxyCanvas.getContext("2d");
const meteorCanvas = document.getElementById("meteorCanvas");
const meteorCtx = meteorCanvas.getContext("2d");
const meteorButton = document.getElementById("meteorButton");

let width = 0;
let height = 0;
let particles = [];
let typingIndex = 0;
let fallTimer = null;
let musicReady = false;
let musicAutoplayBlocked = false;
let noteIndex = -1;
let galaxyWidth = 0;
let galaxyHeight = 0;
let galaxyParticles = [];
let meteors = [];
let galaxyStarted = false;
let galaxyFlash = 0;
let nextStarIndex = 0;
const interactedRibbons = new Set();
const interactedMoments = new Set();

const sweetNotes = [
  "今天的你，适合被花和好消息围绕，也适合被我认真偏爱。",
  "如果快乐有开关，那我希望你看到这一页的时候，它刚好被打开。",
  "我把想见你这件事放进心里置顶，今天也没有取消。",
  "你不用特别完美，因为你出现这件事本身，就已经很好了。",
  "愿今天所有温柔都绕一点路，最后稳稳落到你身边。",
];

const hiddenStarMessages = [
  "第一颗星亮了：愿你今天笑得轻松一点。",
  "第二颗星亮了：愿你被喜欢包围，也被认真选择。",
  "第三颗星亮了：愿我以后有很多机会陪你看日落。",
  "第四颗星亮了：愿我们慢慢把普通日子过得很甜。",
  "五颗星都亮了：隐藏告白解锁。我想把未来很多很多个520，都留给你。",
];

const ribbonMessages = {
  喜欢你: "喜欢你这件事，我想说很多遍，也想用行动慢慢证明。",
  想见你: "想见你的时候，连路上的风都像在催我快一点。",
  偏爱你: "别人那里是刚刚好，到你这里我想多给一点。",
  陪着你: "开心的时候陪你笑，累的时候也陪你慢慢恢复能量。",
};

const momentMessages = {
  今日特权: "今日特权已生效：你的愿望优先级最高，我认真执行。",
  心动存档: "心动存档完成：这一刻已经被我放进长期收藏。",
  长期约定: "长期约定确认：以后每个普通日子，也要认真喜欢你。",
};

document.body.classList.add("entry-active");
mainContent.classList.add("is-locked");

function applyBlessingName(name) {
  pageConfig.name = name.trim() || "亲爱的";
  pageConfig.typedMessage = `在 5 月 20 日这一天，我想把所有温柔、偏爱和认真都送给${pageConfig.name}。`;
  typingIndex = 0;
  typedLine.textContent = "";
  nameNodes.forEach((node) => {
    node.textContent = pageConfig.name;
  });
  typeNextCharacter();
}

function unlockSite(name) {
  applyBlessingName(name);
  sessionStorage.setItem("blessingName", pageConfig.name);
  document.body.classList.remove("entry-active");
  mainContent.classList.remove("is-locked");
  mainContent.setAttribute("aria-hidden", "false");
  entryScreen.classList.add("is-hidden");
  entryScreen.setAttribute("aria-hidden", "true");
  playMusic();
  burstAt(width / 2, height * 0.46, 150);
  rainHearts(width / 2, height * 0.5);
}

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function resizeGalaxyCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  galaxyWidth = window.innerWidth;
  galaxyHeight = window.innerHeight;
  galaxyCanvas.width = Math.floor(galaxyWidth * ratio);
  galaxyCanvas.height = Math.floor(galaxyHeight * ratio);
  meteorCanvas.width = Math.floor(galaxyWidth * ratio);
  meteorCanvas.height = Math.floor(galaxyHeight * ratio);
  galaxyCanvas.style.width = `${galaxyWidth}px`;
  galaxyCanvas.style.height = `${galaxyHeight}px`;
  meteorCanvas.style.width = `${galaxyWidth}px`;
  meteorCanvas.style.height = `${galaxyHeight}px`;
  galaxyCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  meteorCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function addParticle(x, y, burst = false) {
  const colors = ["#ffd38a", "#ec5f83", "#8fd6c5", "#ff8a67", "#ffffff"];
  const speed = burst ? 2.8 + Math.random() * 4.4 : 0.6 + Math.random() * 1.2;
  const angle = burst ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5);

  particles.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: burst ? 2 + Math.random() * 4 : 1 + Math.random() * 2.8,
    life: burst ? 70 + Math.random() * 32 : 90 + Math.random() * 80,
    maxLife: burst ? 102 : 170,
    color: colors[Math.floor(Math.random() * colors.length)],
  });
}

function drawParticles() {
  ctx.clearRect(0, 0, width, height);

  particles = particles.filter((particle) => particle.life > 0);
  particles.forEach((particle) => {
    particle.life -= 1;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.025;

    const alpha = Math.max(particle.life / particle.maxLife, 0);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;

  if (Math.random() > 0.78) {
    addParticle(Math.random() * width, height + 12, false);
  }

  requestAnimationFrame(drawParticles);
}

function burstAt(x, y, count = 90) {
  for (let i = 0; i < count; i += 1) {
    addParticle(x, y, true);
  }
}

function createHeart(x, y) {
  const heart = document.createElement("span");
  const drift = (Math.random() - 0.5) * 180;
  const lift = -120 - Math.random() * 180;

  heart.className = "heart";
  heart.style.left = `${x}px`;
  heart.style.top = `${y}px`;
  heart.style.setProperty("--dx", `${drift}px`);
  heart.style.setProperty("--dy", `${lift}px`);
  heart.style.setProperty("--duration", `${900 + Math.random() * 800}ms`);
  document.body.appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove(), { once: true });
}

function rainHearts(originX = width / 2, originY = height / 2) {
  for (let i = 0; i < 34; i += 1) {
    window.setTimeout(() => {
      createHeart(originX + (Math.random() - 0.5) * 120, originY + (Math.random() - 0.5) * 60);
    }, i * 24);
  }
}

function createFallingItem() {
  const item = document.createElement("span");
  const variants = ["fall-heart", "fall-petal", "fall-flower"];
  const size = 14 + Math.random() * 22;
  const duration = 9 + Math.random() * 8;
  const sway = 2.2 + Math.random() * 2.8;
  const drift = 22 + Math.random() * 58;
  const spin = `${180 + Math.random() * 420}deg`;

  item.className = `fall-item ${variants[Math.floor(Math.random() * variants.length)]}`;
  item.style.setProperty("--left", `${Math.random() * 100}%`);
  item.style.setProperty("--size", `${size}px`);
  item.style.setProperty("--fall-duration", `${duration}s`);
  item.style.setProperty("--sway-duration", `${sway}s`);
  item.style.setProperty("--drift", `${drift}px`);
  item.style.setProperty("--spin", spin);
  item.style.animationDelay = `${Math.random() * 1.2}s`;

  fallingLayer.appendChild(item);
  window.setTimeout(() => item.remove(), (duration + 2) * 1000);
}

function seedGalaxy() {
  galaxyParticles = Array.from({ length: 180 }, () => ({
    x: Math.random() * galaxyWidth,
    y: Math.random() * galaxyHeight,
    size: 0.6 + Math.random() * 2.2,
    speed: 0.08 + Math.random() * 0.24,
    twinkle: Math.random() * Math.PI * 2,
    color: Math.random() > 0.62 ? "#ffd38a" : "#ffffff",
  }));
}

function addMeteor(count = 1, grand = false) {
  for (let i = 0; i < count; i += 1) {
    const big = grand && Math.random() > 0.62;
    const fromLeft = Math.random() > 0.18;

    meteors.push({
      x: fromLeft ? galaxyWidth * (0.22 + Math.random() * 0.88) : -80 - Math.random() * 80,
      y: -70 - Math.random() * galaxyHeight * 0.68,
      vx: fromLeft ? -6.5 - Math.random() * (big ? 6.5 : 3.5) : 6 + Math.random() * 4,
      vy: 7 + Math.random() * (big ? 5.8 : 3.4),
      life: big ? 92 + Math.random() * 48 : 58 + Math.random() * 34,
      length: big ? 220 + Math.random() * 180 : 90 + Math.random() * 130,
      width: big ? 2.4 + Math.random() * 2.2 : 1.1 + Math.random() * 1.6,
      hue: Math.random() > 0.56 ? "gold" : "blue",
    });
  }
}

function grandMeteorShower(waves = 7, count = 12) {
  galaxyFlash = 1;

  for (let wave = 0; wave < waves; wave += 1) {
    window.setTimeout(() => {
      addMeteor(count + Math.floor(Math.random() * 8), true);
    }, wave * 180);
  }
}

function drawGalaxy() {
  galaxyCtx.clearRect(0, 0, galaxyWidth, galaxyHeight);
  meteorCtx.clearRect(0, 0, galaxyWidth, galaxyHeight);

  const nebula = galaxyCtx.createRadialGradient(
    galaxyWidth * 0.58,
    galaxyHeight * 0.46,
    20,
    galaxyWidth * 0.58,
    galaxyHeight * 0.46,
    Math.max(galaxyWidth, galaxyHeight) * 0.58,
  );
  nebula.addColorStop(0, "rgba(255, 140, 194, 0.22)");
  nebula.addColorStop(0.45, "rgba(112, 211, 255, 0.12)");
  nebula.addColorStop(1, "rgba(255, 255, 255, 0)");
  galaxyCtx.fillStyle = nebula;
  galaxyCtx.fillRect(0, 0, galaxyWidth, galaxyHeight);

  galaxyParticles.forEach((star) => {
    star.twinkle += star.speed;
    const alpha = 0.34 + Math.sin(star.twinkle) * 0.28 + 0.34;
    galaxyCtx.globalAlpha = alpha;
    galaxyCtx.fillStyle = star.color;
    galaxyCtx.beginPath();
    galaxyCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    galaxyCtx.fill();
  });

  galaxyCtx.globalAlpha = 1;
  meteors = meteors.filter((meteor) => meteor.life > 0);
  meteors.forEach((meteor) => {
    meteor.life -= 1;
    meteor.x += meteor.vx;
    meteor.y += meteor.vy;

    const gradient = meteorCtx.createLinearGradient(
      meteor.x,
      meteor.y,
      meteor.x - meteor.vx * meteor.length * 0.08,
      meteor.y - meteor.vy * meteor.length * 0.08,
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    gradient.addColorStop(0.25, meteor.hue === "gold" ? "rgba(255, 211, 138, 0.78)" : "rgba(143, 223, 255, 0.78)");
    gradient.addColorStop(1, meteor.hue === "gold" ? "rgba(255, 125, 168, 0)" : "rgba(162, 137, 255, 0)");
    meteorCtx.strokeStyle = gradient;
    meteorCtx.lineWidth = meteor.width;
    meteorCtx.beginPath();
    meteorCtx.moveTo(meteor.x, meteor.y);
    meteorCtx.lineTo(meteor.x - meteor.vx * meteor.length * 0.08, meteor.y - meteor.vy * meteor.length * 0.08);
    meteorCtx.stroke();

    meteorCtx.globalAlpha = Math.min(meteor.life / 40, 1);
    meteorCtx.fillStyle = "#ffffff";
    meteorCtx.beginPath();
    meteorCtx.arc(meteor.x, meteor.y, meteor.width * 1.15, 0, Math.PI * 2);
    meteorCtx.fill();
    meteorCtx.globalAlpha = 1;
  });

  if (galaxyFlash > 0) {
    meteorCtx.fillStyle = `rgba(255, 255, 255, ${galaxyFlash * 0.16})`;
    meteorCtx.fillRect(0, 0, galaxyWidth, galaxyHeight);
    galaxyFlash *= 0.88;
  }

  if (galaxyPage.classList.contains("is-open") && Math.random() > 0.975) {
    addMeteor(1, false);
  }

  requestAnimationFrame(drawGalaxy);
}

function startFallingLove() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  for (let i = 0; i < 18; i += 1) {
    window.setTimeout(createFallingItem, i * 220);
  }

  fallTimer = window.setInterval(() => {
    const activeItems = fallingLayer.querySelectorAll(".fall-item").length;
    if (activeItems < 42) {
      createFallingItem();
    }
  }, 520);
}

function openSurprise(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  playMusic();
  surprise.classList.add("is-open");
  surprise.setAttribute("aria-hidden", "false");
  burstAt(x, y, 130);
  rainHearts(x, y);
}

function hideSurprise() {
  surprise.classList.remove("is-open");
  surprise.setAttribute("aria-hidden", "true");
}

function typeNextCharacter() {
  if (typingIndex <= pageConfig.typedMessage.length) {
    typedLine.textContent = pageConfig.typedMessage.slice(0, typingIndex);
    typingIndex += 1;
    window.setTimeout(typeNextCharacter, 58);
  }
}

function celebrateButton(button) {
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  button.classList.add("is-used");
  burstAt(x, y, 70);
  rainHearts(x, y);
}

function pulseElement(element) {
  element.classList.remove("is-pulsing");
  void element.offsetWidth;
  element.classList.add("is-pulsing");
}

function markInteracted(element) {
  element.classList.add("is-interacted");
  pulseElement(element);
}

function updateLoveScore() {
  const litStars = document.querySelectorAll(".star-button.is-lit").length;
  const checkedCount = document.querySelectorAll("[data-check]:checked").length;
  const usedCoupons = document.querySelectorAll(".coupon.is-used").length;
  const hasNote = noteIndex >= 0 ? 1 : 0;
  const score = Math.min(
    100,
    20 +
      litStars * 8 +
      checkedCount * 10 +
      usedCoupons * 8 +
      hasNote * 10 +
      interactedRibbons.size * 4 +
      interactedMoments.size * 6,
  );

  loveScore.textContent = `${score}%`;
  loveMeterFill.style.width = `${score}%`;

  if (score >= 100) {
    burstAt(width / 2, height * 0.32, 160);
    rainHearts(width / 2, height * 0.35);
  }
}

function drawSweetNote(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const panel = event.currentTarget.closest(".play-panel");
  let nextIndex = Math.floor(Math.random() * sweetNotes.length);

  if (nextIndex === noteIndex) {
    nextIndex = (nextIndex + 1) % sweetNotes.length;
  }

  noteIndex = nextIndex;
  noteText.textContent = sweetNotes[noteIndex];
  markInteracted(panel);
  burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 58);
  updateLoveScore();
}

function lightStar(button) {
  const index = Number(button.dataset.starIndex);
  const rect = button.getBoundingClientRect();
  const panel = button.closest(".play-panel");

  if (index !== nextStarIndex) {
    starMessage.textContent = `要按顺序点哦，下一颗是第 ${nextStarIndex + 1} 颗星。`;
    button.classList.remove("is-wrong");
    void button.offsetWidth;
    button.classList.add("is-wrong");
    burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    return;
  }

  button.classList.add("is-lit");
  button.classList.remove("is-next");
  nextStarIndex += 1;
  starButtons[nextStarIndex]?.classList.add("is-next");
  starMessage.textContent = hiddenStarMessages[index] || hiddenStarMessages[hiddenStarMessages.length - 1];
  markInteracted(panel);
  burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 50);

  if ([...starButtons].every((star) => star.classList.contains("is-lit"))) {
    burstAt(width / 2, height * 0.38, 130);
    rainHearts(width / 2, height * 0.4);
  }

  updateLoveScore();
}

function activateTimeline(item) {
  timelineItems.forEach((timelineItem) => timelineItem.classList.remove("is-open"));
  item.classList.add("is-open");
  markInteracted(item);

  const rect = item.getBoundingClientRect();
  burstAt(rect.left + 46, rect.top + rect.height / 2, 38);
}

function showFlowerMeaning(card) {
  flowerCards.forEach((flowerCard) => flowerCard.classList.remove("is-selected"));
  card.classList.add("is-selected");
  flowerMeaning.textContent = card.dataset.flower;
  markInteracted(card);

  const rect = card.getBoundingClientRect();
  burstAt(rect.left + rect.width * 0.78, rect.top + 42, 46);
  rainHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function showFloatingMessage(text, x, y) {
  const message = document.createElement("span");
  message.className = "floating-message";
  message.textContent = text;
  message.style.left = `${Math.min(Math.max(x, 18), width - 18)}px`;
  message.style.top = `${Math.min(Math.max(y, 80), height - 80)}px`;
  document.body.appendChild(message);
  message.addEventListener("animationend", () => message.remove(), { once: true });
}

function activateRibbon(button) {
  const rect = button.getBoundingClientRect();
  const key = button.dataset.ribbon;

  interactedRibbons.add(key);
  markInteracted(button);
  showFloatingMessage(ribbonMessages[key], rect.left + rect.width / 2, rect.top - 8);
  burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 64);
  rainHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);
  updateLoveScore();
}

function activateMoment(card) {
  const rect = card.getBoundingClientRect();
  const key = card.dataset.moment;

  interactedMoments.add(key);
  markInteracted(card);
  showFloatingMessage(momentMessages[key], rect.left + rect.width / 2, rect.top + rect.height * 0.18);
  burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 82);
  rainHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);
  updateLoveScore();
}

function openGalaxy() {
  playMusic();
  resizeGalaxyCanvas();

  if (!galaxyParticles.length) {
    seedGalaxy();
  }

  if (!galaxyStarted) {
    galaxyStarted = true;
    drawGalaxy();
  }

  galaxyPage.classList.add("is-open");
  galaxyPage.setAttribute("aria-hidden", "false");
  grandMeteorShower(7, 12);
  burstAt(width / 2, height * 0.42, 180);
  rainHearts(width / 2, height * 0.45);
}

function hideGalaxy() {
  galaxyPage.classList.remove("is-open");
  galaxyPage.setAttribute("aria-hidden", "true");
}

function updateMusicButton() {
  musicToggle.classList.toggle("is-playing", !bgMusic.paused);
  musicToggle.classList.toggle("is-missing", !musicReady);
  musicToggle.setAttribute("aria-label", bgMusic.paused ? "播放背景音乐" : "暂停背景音乐");
  musicToggle.title = musicReady
    ? "背景音乐：Sincere Love"
    : "背景音乐文件加载失败";
}

async function playMusic() {
  if (!musicReady && bgMusic.readyState < 2) {
    updateMusicButton();
    return;
  }

  try {
    bgMusic.muted = false;
    await bgMusic.play();
    musicAutoplayBlocked = false;
  } catch (error) {
    musicAutoplayBlocked = true;
    updateMusicButton();
  }
}

async function tryAutoplayMusic() {
  if (!bgMusic.paused) {
    updateMusicButton();
    return;
  }

  try {
    bgMusic.muted = false;
    await bgMusic.play();
    musicAutoplayBlocked = false;
  } catch (error) {
    musicAutoplayBlocked = true;
    updateMusicButton();
  }
}

function unlockMusicAfterGesture() {
  if (bgMusic.paused || musicAutoplayBlocked) {
    playMusic();
  }
}

function toggleMusic() {
  if (!musicReady) {
    updateMusicButton();
    return;
  }

  if (bgMusic.paused) {
    playMusic();
  } else {
    bgMusic.pause();
  }
}

function setupMusic() {
  bgMusic.loop = true;
  bgMusic.volume = 0.72;
  bgMusic.autoplay = true;

  bgMusic.addEventListener("canplaythrough", () => {
    musicReady = true;
    tryAutoplayMusic();
    updateMusicButton();
  });

  bgMusic.addEventListener("loadeddata", () => {
    musicReady = true;
    tryAutoplayMusic();
    updateMusicButton();
  });

  bgMusic.addEventListener("error", () => {
    musicReady = false;
    updateMusicButton();
  });

  bgMusic.addEventListener("play", updateMusicButton);
  bgMusic.addEventListener("pause", updateMusicButton);
  musicToggle.addEventListener("click", toggleMusic);
  document.addEventListener("pointerdown", unlockMusicAfterGesture, { once: true });
  document.addEventListener("keydown", unlockMusicAfterGesture, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tryAutoplayMusic();
    }
  });
  updateMusicButton();
  tryAutoplayMusic();
}

resizeCanvas();
drawParticles();
startFallingLove();
setupMusic();

const savedBlessingName = sessionStorage.getItem("blessingName");
if (savedBlessingName) {
  unlockSite(savedBlessingName);
} else {
  nameNodes.forEach((node) => {
    node.textContent = pageConfig.name;
  });
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("resize", () => {
  resizeGalaxyCanvas();
  seedGalaxy();
});

openGift.addEventListener("click", openSurprise);
closeSurprise.addEventListener("click", hideSurprise);
surprise.addEventListener("click", (event) => {
  if (event.target === surprise) {
    hideSurprise();
  }
});

sealButton.addEventListener("click", (event) => {
  markInteracted(event.currentTarget);
  celebrateButton(event.currentTarget);
  openGalaxy();
});

coupons.forEach((coupon) => {
  coupon.addEventListener("click", () => {
    markInteracted(coupon);
    celebrateButton(coupon);
    updateLoveScore();
  });
});

ribbonButtons.forEach((button) => {
  button.addEventListener("click", () => activateRibbon(button));
});

momentCards.forEach((card) => {
  card.addEventListener("click", () => activateMoment(card));
});

drawNote.addEventListener("click", drawSweetNote);

starButtons.forEach((button) => {
  button.addEventListener("click", () => lightStar(button));
});

checklistItems.forEach((item) => {
  item.addEventListener("change", (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    markInteracted(event.currentTarget.closest(".check-line"));
    markInteracted(event.currentTarget.closest(".play-panel"));
    burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
    updateLoveScore();
  });
});

timelineItems.forEach((item) => {
  item.addEventListener("click", () => activateTimeline(item));
});

flowerCards.forEach((card) => {
  card.addEventListener("click", () => showFlowerMeaning(card));
});

closeGalaxy.addEventListener("click", hideGalaxy);
galaxyPage.addEventListener("click", (event) => {
  if (event.target === galaxyPage) {
    hideGalaxy();
  }
});
meteorButton.addEventListener("click", () => {
  grandMeteorShower(10, 16);
  burstAt(width / 2, height * 0.36, 180);
  rainHearts(width / 2, height * 0.4);
});

entryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  unlockSite(blessingNameInput.value);
});

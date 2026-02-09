const heroImg = document.getElementById("heroImg");
const secondImg = document.getElementById("secondImg");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const after = document.getElementById("after");
const question = document.getElementById("question");
const actions = document.getElementById("actions");
const canvas = document.getElementById("heartsCanvas");
const ctx = canvas.getContext("2d");
const bgMusic = document.getElementById("bgMusic");

// Images are provided in HTML via src attributes.

let noPos = { x: 0, y: 0 };

function isMobile() {
  return window.matchMedia('(max-width: 520px)').matches;
}

function placeNoButton(initial = false) {
  const rect = actions.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const padding = 12;

  const maxX = rect.width - btnRect.width - padding;
  const maxY = rect.height - btnRect.height - padding;
  const minY = isMobile() ? rect.height * 0.55 : padding / 2;

  let x = Math.random() * Math.max(10, maxX) + padding / 2;
  let y = Math.random() * Math.max(10, maxY - minY) + minY;

  if (initial) {
    x = rect.width * 0.55;
    y = isMobile() ? rect.height * 0.62 : rect.height * 0.1;
  }

  noPos = { x, y };
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function repelNoButton(clientX, clientY) {
  const rect = actions.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const btnCenter = {
    x: btnRect.left + btnRect.width / 2,
    y: btnRect.top + btnRect.height / 2,
  };
  const pointer = { x: clientX, y: clientY };

  if (dist(btnCenter, pointer) < 110) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 90 + Math.random() * 80;
    let x = noPos.x + Math.cos(angle) * radius;
    let y = noPos.y + Math.sin(angle) * radius;

    const minY = isMobile() ? rect.height * 0.55 : 6;
    x = Math.min(rect.width - btnRect.width - 6, Math.max(6, x));
    y = Math.min(rect.height - btnRect.height - 6, Math.max(minY, y));

    noPos = { x, y };
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
  }
}

window.addEventListener("resize", () => placeNoButton(true));

actions.addEventListener("mousemove", (e) =>
  repelNoButton(e.clientX, e.clientY),
);
actions.addEventListener(
  "touchmove",
  (e) => {
    const t = e.touches[0];
    if (t) repelNoButton(t.clientX, t.clientY);
  },
  { passive: true },
);

actions.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    if (t) repelNoButton(t.clientX, t.clientY);
  },
  { passive: true },
);

placeNoButton(true);
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  placeNoButton();
});

// Hearts rain
let hearts = [];
let animating = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function spawnHeart() {
  const size = 12 + Math.random() * 18;
  hearts.push({
    x: Math.random() * canvas.width,
    y: -20,
    size,
    speed: 1.2 + Math.random() * 2.4,
    drift: (Math.random() - 0.5) * 1.2,
    alpha: 0.8 + Math.random() * 0.2,
  });
}

function drawHeart(h) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(h.size / 20, h.size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(0, -2, -12, -2, -12, 8);
  ctx.bezierCurveTo(-12, 16, -4, 22, 0, 26);
  ctx.bezierCurveTo(4, 22, 12, 16, 12, 8);
  ctx.bezierCurveTo(12, -2, 0, -2, 0, 6);
  ctx.closePath();
  ctx.fillStyle = `rgba(255, 95, 143, ${h.alpha})`;
  ctx.fill();
  ctx.restore();
}

function animateHearts() {
  if (!animating) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (hearts.length < 140 && Math.random() < 0.7) spawnHeart();

  hearts.forEach((h) => {
    h.y += h.speed;
    h.x += h.drift;
    drawHeart(h);
  });

  hearts = hearts.filter((h) => h.y < canvas.height + 40);
  requestAnimationFrame(animateHearts);
}

function playMusic() {
  if (!bgMusic) return;
  bgMusic.currentTime = 0;
  bgMusic.volume = 0.8;
  const playPromise = bgMusic.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

yesBtn.addEventListener("click", () => {
  after.classList.add("show");
  animating = true;
  resizeCanvas();
  animateHearts();
  playMusic();
  question.classList.add("fade-out");
  actions.classList.add("fade-out");
  heroImg.classList.add("fade-out");
  setTimeout(() => {
    question.remove();
    actions.remove();
    heroImg.remove();
  }, 450);
  yesBtn.disabled = true;
  noBtn.disabled = true;
});

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

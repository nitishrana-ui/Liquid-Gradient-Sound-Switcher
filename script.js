// ---------- COLOR ENGINE ----------
const hexToRgb = (hex) => {
  hex = hex.replace("#", "");
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  const int = parseInt(hex, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
};

const lerp = (a, b, t) => a + (b - a) * t;
const lerpColor = (c1, c2, t) => [
  Math.round(lerp(c1[0], c2[0], t)),
  Math.round(lerp(c1[1], c2[1], t)),
  Math.round(lerp(c1[2], c2[2], t)),
];

const PRESETS = {
  red: ["#ff5f6d", "#ff9966"],
  blue: ["#43c6ac", "#191654"],
  green: ["#7bd389", "#00b09b"],
  yellow: ["#ffd166", "#ffbf69"],
  reset: ["#ffffff", "#f5f5f5"],
};

let currentA = hexToRgb("#ffffff");
let currentB = hexToRgb("#f5f5f5");

const applyGradient = (a, b) => {
  document.documentElement.style.setProperty("--g0", `${a[0]},${a[1]},${a[2]}`);
  document.documentElement.style.setProperty("--g1", `${b[0]},${b[1]},${b[2]}`);
};

let anim;

function animateGradient(toA, toB, duration = 700) {
  cancelAnimationFrame(anim);

  const start = performance.now();
  const fromA = currentA;
  const fromB = currentB;
  const targetA = hexToRgb(toA);
  const targetB = hexToRgb(toB);

  const ease = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function frame(time) {
    const t = Math.min(1, (time - start) / duration);
    const e = ease(t);

    const a = lerpColor(fromA, targetA, e);
    const b = lerpColor(fromB, targetB, e);

    applyGradient(a, b);

    if (t < 1) anim = requestAnimationFrame(frame);
    else {
      currentA = targetA;
      currentB = targetB;
    }
  }

  anim = requestAnimationFrame(frame);
}

// ---------- SOUND ----------
let audioCtx;

function playClick(freq = 700) {
  if (!audioCtx) audioCtx = new AudioContext();

  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  const now = audioCtx.currentTime;

  o.frequency.setValueAtTime(freq, now);

  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.07, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  o.connect(g);
  g.connect(audioCtx.destination);

  o.start();
  o.stop(now + 0.1);
}

// ---------- EVENTS ----------
document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("pointerdown", () => {
    const key = btn.dataset.key;

    const freqMap = {
      red: 750,
      blue: 520,
      green: 880,
      yellow: 630,
      reset: 400,
    };

    if (audioCtx?.state === "suspended") audioCtx.resume();

    playClick(freqMap[key] || 700);

    const preset = PRESETS[key] || PRESETS.reset;
    animateGradient(preset[0], preset[1]);
  });
});

// init
applyGradient(currentA, currentB);

/* =====================================================
   ✏️  EDIT ONLY THIS BOX  (keep the quotes "" and commas)
   ===================================================== */
const CONFIG = {
  coverText: "A special card for you!",     // text on the opening screen
  title:     "Merry Christmas",             // big heading
  subtitle:  "& Happy New Year 2027",       // line under the heading
  to:        "Dear Friends & Family,",      // who the card is for
  message:   "Wishing you a season full of joy, love and laughter. May the new year bring you happiness, good health and lots of success!",
  from:      "With love,Akshay ",        // 👈 put your name here

  newYear:   "2027-01-01T00:00:00",         // countdown target
  countLabel:"Time left to say hello to 2027 🎉 ✨",

  themeSeconds: 5,     // style changes every 5 seconds
  snowAmount: 120,     // more = more snow (try 60 to 250)

  musicSpeed: 0.25,    // seconds per beat: smaller = FASTER (try 0.2 to 0.35)
  musicUrl: "https://www.gutenberg.org/files/10535/10535-m/10535-m.mp3"         // optional: paste a direct .mp3 link to use your own music
};
/* ===================================================== */


/* ---------- Put the text on the page ---------- */
const $ = (id) => document.getElementById(id);

$("coverText").textContent  = CONFIG.coverText;
$("title").textContent      = CONFIG.title;
$("subtitle").textContent   = CONFIG.subtitle;
$("toLine").textContent     = CONFIG.to;
$("message").textContent    = CONFIG.message;
$("fromLine").textContent   = CONFIG.from;
$("countLabel").textContent = CONFIG.countLabel;
document.title = CONFIG.title + " 🎄";

/* ---------- Styles change automatically ---------- */
const themes = ["red", "blue", "green", "gold"];
let themeIndex = 0;
document.body.dataset.theme = themes[themeIndex];

setInterval(() => {
  themeIndex = (themeIndex + 1) % themes.length;
  document.body.dataset.theme = themes[themeIndex];
}, CONFIG.themeSeconds * 1000);

/* ---------- Snow ---------- */
const canvas = $("snow");
const ctx = canvas.getContext("2d");
let flakes = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
function makeFlakes() {
  flakes = Array.from({ length: CONFIG.snowAmount }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    speed: Math.random() * 1 + 0.5,
    drift: Math.random() * Math.PI * 2
  }));
}
function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  flakes.forEach((f) => {
    f.y += f.speed;
    f.drift += 0.01;
    f.x += Math.sin(f.drift) * 0.6;
    if (f.y > canvas.height) { f.y = -5; f.x = Math.random() * canvas.width; }
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(drawSnow);
}
resize();
makeFlakes();
drawSnow();
window.addEventListener("resize", () => { resize(); makeFlakes(); });

/* ---------- Countdown ---------- */
const target = new Date(CONFIG.newYear).getTime();

function updateCountdown() {
  const diff = target - Date.now();

  if (diff <= 0) {
    $("countdown").innerHTML = '<p class="celebrate">🎉 Happy New Year! 🎉</p>';
    return;
  }

  const days  = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins  = Math.floor((diff % 3600000) / 60000);
  const secs  = Math.floor((diff % 60000) / 1000);

  $("cDays").textContent  = days;
  $("cHours").textContent = String(hours).padStart(2, "0");
  $("cMins").textContent  = String(mins).padStart(2, "0");
  $("cSecs").textContent  = String(secs).padStart(2, "0");

  setTimeout(updateCountdown, 1000);
}
updateCountdown();

/* ---------- Jingle Bells (built in: bells + bass, faster) ---------- */
const NOTES = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.0 };
const SONG = [
  ["E",1],["E",1],["E",2], ["E",1],["E",1],["E",2],
  ["E",1],["G",1],["C",1.5],["D",0.5],["E",4],
  ["F",1],["F",1],["F",1.5],["F",0.5], ["F",1],["E",1],["E",1],["E",0.5],["E",0.5],
  ["E",1],["D",1],["D",1],["E",1], ["D",2],["G",2]
];
const BASS = [130.81, 130.81, 130.81, 130.81, 87.31, 130.81, 130.81, 98.0]; // one note per bar

let audioCtx = null;
let audioEl = null;

function tone(freq, start, length, type, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

function playSong() {
  const beat = CONFIG.musicSpeed;
  const start = audioCtx.currentTime + 0.1;
  let t = start;

  SONG.forEach(([note, beats]) => {
    const f = NOTES[note];
    tone(f,     t, beats * beat * 0.9, "triangle", 0.22);  // main tune
    tone(f * 2, t, beats * beat * 0.5, "sine",     0.07);  // bell sparkle
    t += beats * beat;
  });

  BASS.forEach((f, bar) => {                               // soft bass, one per bar
    tone(f, start + bar * 4 * beat, 4 * beat * 0.9, "sine", 0.16);
  });

  setTimeout(playSong, (t - audioCtx.currentTime + 1) * 1000);  // repeat forever
}

function startMusic() {
  if (CONFIG.musicUrl) {
    audioEl = new Audio(CONFIG.musicUrl);
    audioEl.loop = true;
    audioEl.play().catch(() => {});
  } else {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    playSong();
  }
}

/* ---------- Open the card (music starts here) ---------- */
$("openBtn").onclick = () => {
  $("cover").classList.add("hidden");
  $("card").classList.remove("hidden");
  startMusic();
};
const $ = id => document.getElementById(id);
const CONFIG = JSON.parse($("birthday-config").textContent);
CONFIG.unlockAt = new Date(CONFIG.unlockAt);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const heartSVG = '<svg viewBox="0 0 32 29"><use href="#heart"/></svg>';
let unlocked = false;

/* ---------- screen switching (locked until unlocked) ---------- */
function goTo(id){
  if (id !== "s1" && !unlocked) return;
  document.querySelectorAll(".screen").forEach(s => {
    const on = s.id === id;
    s.classList.toggle("active", on);
    s.inert = !on;
    if (on) s.scrollTop = 0;
  });
  if (id !== "s3") stopStory();
}
document.querySelectorAll(".screen:not(.active)").forEach(s => s.inert = true);

/* ---------- floating hearts ---------- */
function floatHeart(){
  if (document.hidden || reduceMotion) return;
  const size = 10 + Math.random() * 20;
  const wrap = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  wrap.setAttribute("viewBox", "0 0 32 29");
  wrap.setAttribute("class", "float-heart");
  wrap.innerHTML = '<use href="#heart"/>';
  Object.assign(wrap.style, {
    width: size + "px", height: size + "px",
    left: Math.random() * 100 + "%",
    animationDuration: 7 + Math.random() * 7 + "s"
  });
  wrap.addEventListener("animationend", () => wrap.remove());
  $("hearts").appendChild(wrap);
}
setInterval(floatHeart, 800);
for (let i = 0; i < 4; i++) floatHeart();

/* ---------- hearts + confetti burst ---------- */
const canvas = $("confetti"), ctx = canvas.getContext("2d");
let bits = [], burstRunning = false;

function burst(){
  if (reduceMotion) return;
  const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ["#a8294f", "#e0607f", "#f4a6b8", "#ffd9a8", "#fff8f0", "#d4af6a"];
  [[.5,.45],[.2,.6],[.8,.6]].forEach(([x,y]) => {
    for (let i = 0; i < 70; i++){
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 9;
      bits.push({
        x: W*x, y: H*y, vx: Math.cos(a)*v, vy: Math.sin(a)*v - 5,
        r: 4 + Math.random()*7, spin: Math.random()*6, heart: Math.random() < .45,
        color: colors[Math.random()*colors.length | 0], life: 1
      });
    }
  });
  if (!burstRunning){ burstRunning = true; requestAnimationFrame(drawBurst); }
}
function drawBurst(){
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  bits.forEach(p => {
    p.vx *= .98; p.vy = p.vy * .98 + .22;
    p.x += p.vx; p.y += p.vy; p.spin += .12; p.life -= .0065;
    ctx.save();
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    if (p.heart){
      const r = p.r;
      ctx.rotate(Math.sin(p.spin) * .5);
      ctx.beginPath();
      ctx.moveTo(0, r);
      ctx.bezierCurveTo(-r*1.8, -r*.2, -r*.7, -r*1.5, 0, -r*.5);
      ctx.bezierCurveTo(r*.7, -r*1.5, r*1.8, -r*.2, 0, r);
      ctx.fill();
    } else {
      ctx.rotate(p.spin);
      ctx.fillRect(-p.r/2, -p.r/4, p.r, p.r/2 * Math.abs(Math.cos(p.spin)) + 1);
    }
    ctx.restore();
  });
  bits = bits.filter(p => p.life > 0 && p.y < innerHeight + 30);
  if (bits.length) requestAnimationFrame(drawBurst);
  else { burstRunning = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- calendar ---------- */
(function buildCalendar(){
  const t = CONFIG.unlockAt, y = t.getFullYear(), mo = t.getMonth(), now = new Date();
  $("month").textContent = t.toLocaleDateString("en-GB", { month:"long", year:"numeric" });
  let html = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => `<span class="dow">${d}</span>`).join("");
  html += "<span></span>".repeat(new Date(y, mo, 1).getDay());
  const days = new Date(y, mo + 1, 0).getDate();
  for (let d = 1; d <= days; d++){
    const isToday = now.getFullYear() === y && now.getMonth() === mo && now.getDate() === d;
    if (d === t.getDate()) html += `<span class="special" aria-label="${d}, your special day">${heartSVG}<b>${d}</b></span>`;
    else html += `<span class="${isToday ? "today" : ""}">${d}</span>`;
  }
  $("grid").innerHTML = html;
})();

/* ---------- countdown ---------- */
let timer;
function unlock(celebrate){
  unlocked = true;
  clearInterval(timer);
  $("countdown").hidden = true;
  $("testCountdownBtn").hidden = true;
  $("waiting").textContent = "It's time, my love ♡";
  setTimeout(() => { goTo("s2"); setTimeout(typeGreeting, 600); }, 1700);
  if (celebrate){
    burst(); setTimeout(burst, 900); setTimeout(burst, 1800);
  }
}
function tick(celebrate = true){
  if (unlocked) return;
  const left = CONFIG.unlockAt - Date.now();
  if (left <= 0) return unlock(celebrate);
  const s = Math.ceil(left / 1000);
  const parts = { d: s/86400, h: s%86400/3600, m: s%3600/60, s: s%60 };
  for (const k in parts) $(k).textContent = String(Math.floor(parts[k])).padStart(2, "0");
}
timer = setInterval(tick, 250);
tick(false);
document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

$("testCountdownBtn").addEventListener("click", () => {
  CONFIG.unlockAt = new Date(Date.now() + 5000);
  $("countdown").hidden = false;
  $("testCountdownBtn").disabled = true;
  $("testCountdownBtn").textContent = "Test running…";
  $("waiting").textContent = "Your surprise is almost ready…";
  tick(false);
});

/* ---------- greeting typewriter ---------- */
let typing;
function typeGreeting(){
  const lines = [["line1", "Happy Birthday"], ["line2", CONFIG.herName]];
  let l = 0, i = 0;
  clearTimeout(typing);
  lines.forEach(([id]) => { $(id).textContent = ""; $(id).className = ""; });
  $("storyBtn").classList.remove("show");
  (function step(){
    const [id, text] = lines[l], chars = Array.from(text);
    $(id).className = "caret";
    $(id).textContent = chars.slice(0, ++i).join("");
    if (i < chars.length) typing = setTimeout(step, 110);
    else if (l < lines.length - 1){ $(id).className = ""; l++; i = 0; typing = setTimeout(step, 400); }
    else typing = setTimeout(() => { $("storyBtn").classList.add("show"); burst(); }, 500);
  })();
}

/* ---------- photo story ---------- */
const slides = CONFIG.slides, story = $("s3");
const DURATION = CONFIG.secondsPerSlide * 1000;
const CHAR_MS = 40, LINE_GAP = 500, HOLD_MS = 1100;
let index = 0, elapsed = 0, last = 0, raf = 0, press = null;
let phase = "text", introMs = 0, total = 0, lineEls = [], shown = [], starts = [], pendingCard = null;
story.style.setProperty("--dur", CONFIG.secondsPerSlide + "s");
$("bars").innerHTML = slides.map(() => '<div class="bar"><i></i></div>').join("");
const fills = [...document.querySelectorAll(".bar i")];

function buildPhotoCard(data, i){
  const card = document.createElement("figure");
  card.className = "polaroid late" + (i === 0 ? " first-memory" : "");
  card.style.setProperty("--tilt", (i % 2 ? 2 : -2) + "deg");
  card.innerHTML = '<div class="tape"></div><div class="frame"></div>' +
    '<figcaption class="meta"><div class="date"></div><div class="caption"></div></figcaption>';
  card.querySelector(".date").textContent = data.date;
  card.querySelector(".caption").textContent = data.caption;

  const placeholder = () => {
    const ph = document.createElement("div");
    ph.className = "placeholder";
    ph.innerHTML = heartSVG + "<em>a memory goes here</em><small></small>";
    ph.querySelector("small").textContent = data.photo;
    return ph;
  };
  if (data.photo){
    const img = new Image();
    img.alt = data.caption;
    img.draggable = false;
    img.onerror = () => img.replaceWith(placeholder());
    card.querySelector(".frame").appendChild(img);
    img.src = data.photo;
  } else card.querySelector(".frame").appendChild(placeholder());
  return card;
}
function buildIntro(data){
  const intro = document.createElement("div");
  intro.className = "intro";
  const chapter = document.createElement("div");
  chapter.className = "chapter";
  chapter.textContent = data.chapter || "";
  const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  heart.setAttribute("viewBox", "0 0 32 29");
  heart.setAttribute("class", "chapter-heart");
  heart.innerHTML = '<use href="#heart"/>';
  const box = document.createElement("div");
  box.className = "story-lines" + (data.singleLine ? " single-line" : "");
  const lines = (data.lines || []).slice(0, 5);
  lineEls = []; shown = []; starts = [];
  let cursor = 500;
  lines.forEach((text, k) => {
    const el = document.createElement("div");
    el.className = "story-line" + (k === lines.length - 1 && lines.length > 1 ? " last" : "");
    const typed = document.createElement("span"), remaining = document.createElement("span");
    typed.className = "typed"; remaining.className = "remaining"; remaining.textContent = text;
    el.append(typed, remaining); box.appendChild(el);
    const chars = Array.from(text);
    lineEls.push({ el, typed, remaining, chars }); shown.push(-1); starts.push(cursor);
    cursor += chars.length * CHAR_MS + LINE_GAP;
  });
  introMs = lines.length ? cursor + HOLD_MS : 0;
  intro.append(chapter, heart, box);
  if (!reduceMotion) for (let s = 0; s < 7; s++){
    const spark = document.createElement("i"); spark.className = "spark";
    spark.style.left = Math.random() * 100 + "%"; spark.style.top = Math.random() * 100 + "%";
    spark.style.animationDelay = Math.random() * 3 + "s"; intro.appendChild(spark);
  }
  return intro;
}
function renderText(){
  lineEls.forEach(({ el, typed, remaining, chars }, k) => {
    const n = Math.max(0, Math.min(chars.length, Math.floor((elapsed - starts[k]) / CHAR_MS)));
    if (n === shown[k]) return;
    shown[k] = n;
    typed.textContent = chars.slice(0, n).join("");
    remaining.textContent = chars.slice(n).join("");
    el.classList.toggle("typing", n > 0 && n < chars.length);
  });
}
function revealPhoto(){
  if (phase === "photo") return;
  phase = "photo";
  const intro = $("stage").querySelector(".intro");
  if (intro){
    intro.classList.add("out");
    intro.addEventListener("transitionend", () => intro.remove(), { once:true });
  }
  $("stage").appendChild(pendingCard);
}
function showSlide(i){
  index = i; elapsed = 0;
  fills.forEach((f, n) => f.style.transform = `scaleX(${n < i ? 1 : 0})`);
  const data = slides[i];
  pendingCard = buildPhotoCard(data, i);
  const intro = buildIntro(data);
  total = introMs + DURATION;
  if (introMs){ phase = "text"; $("stage").replaceChildren(intro); renderText(); }
  else { phase = "text"; $("stage").replaceChildren(); revealPhoto(); }
  if (slides[i + 1]?.photo) new Image().src = slides[i + 1].photo;
}
function loop(now){
  const dt = Math.min(now - last, 100);
  last = now;
  if (!press && !document.hidden){
    elapsed += dt;
    fills[index].style.transform = `scaleX(${Math.min(elapsed / total, 1)})`;
    if (phase === "text"){
      renderText();
      if (elapsed >= introMs) revealPhoto();
    }
    if (elapsed >= total && !next()) return;
  }
  raf = requestAnimationFrame(loop);
}
function startStory(){
  stopStory();
  goTo("s3");
  showSlide(0);
  last = performance.now();
  raf = requestAnimationFrame(loop);
}
function stopStory(){
  cancelAnimationFrame(raf);
  press = null;
  story.classList.remove("held");
}
function next(){
  if (index < slides.length - 1){ showSlide(index + 1); return true; }
  showLetterScreen();
  return false;
}
function back(){ showSlide(Math.max(index - 1, 0)); }
function advance(){
  if (phase === "text"){ elapsed = introMs; renderText(); revealPhoto(); }
  else next();
}

story.addEventListener("pointerdown", e => {
  if (press || e.button > 0) return;
  press = { id: e.pointerId, at: performance.now() };
  story.classList.add("held");
  try { story.setPointerCapture(e.pointerId); } catch (_) {}
});
function release(e, cancelled){
  if (!press || e.pointerId !== press.id) return;
  const short = performance.now() - press.at < 250;
  press = null;
  story.classList.remove("held");
  if (!cancelled && short) (e.clientX < innerWidth * .35) ? back() : advance();
}
story.addEventListener("pointerup", e => release(e, false));
story.addEventListener("pointercancel", e => release(e, true));
story.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("keydown", e => {
  if (!story.classList.contains("active")) return;
  if (e.key === "ArrowRight") advance();
  if (e.key === "ArrowLeft") back();
});

/* ---------- letter ---------- */
$("signName").textContent = CONFIG.yourName;
$("signName").dataset.fullText = CONFIG.yourName;
$("signOff").dataset.fullText = $("signOff").textContent;
function sizeSignatureLine(el){
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
  ctx.font = getComputedStyle(el).font;
  el.style.width = Math.ceil(ctx.measureText(el.dataset.fullText).width + 4) + "px";
}
sizeSignatureLine($("signOff"));
sizeSignatureLine($("signName"));
let opening, letterTyping, letterShownAt = 0;
function typeLetter(){
  const body = $("letterText"), signOff = $("signOff"), name = $("signName");
  const parts = [
    { el: body, chars: Array.from(CONFIG.letter) },
    { el: signOff, chars: Array.from(signOff.dataset.fullText || signOff.textContent) },
    { el: name, chars: Array.from(name.dataset.fullText || name.textContent) },
  ];
  clearTimeout(letterTyping);
  parts.forEach(({ el }) => { el.textContent = ""; el.classList.remove("typing"); });
  if (reduceMotion){
    body.textContent = CONFIG.letter;
    signOff.textContent = signOff.dataset.fullText;
    name.textContent = name.dataset.fullText;
    $("replayBtn").hidden = false;
    return;
  }
  let partIndex = 0, charIndex = 0;
  parts[0].el.classList.add("typing");
  function step(){
    const part = parts[partIndex];
    const char = part.chars[charIndex];
    part.el.textContent += char;
    const wait = char === "\n" ? 320
      : ".!?…".includes(char) ? 300
      : ",;:—–".includes(char) ? 170
      : 44;
    charIndex++;
    if (charIndex >= part.chars.length){
      part.el.classList.remove("typing");
      partIndex++; charIndex = 0;
      if (partIndex >= parts.length){ $("replayBtn").hidden = false; return; }
      const next = parts[partIndex].el;
      if (next === signOff || next === name){
        letterTyping = setTimeout(() => {
          next.classList.add("typing");
          step();
        }, 500);
        return;
      }
      next.classList.add("typing");
    }
    letterTyping = setTimeout(step, wait);
  }
  step();
}
function showLetterScreen(){
  clearTimeout(opening);
  clearTimeout(letterTyping);
  letterShownAt = performance.now();
  $("envelope").classList.remove("open");
  $("envelope").hidden = false;
  $("tapNote").hidden = false;
  $("letter").hidden = true;
  $("letterText").textContent = "";
  $("letterText").classList.remove("typing");
  $("signOff").textContent = "";
  $("signName").textContent = "";
  $("replayBtn").hidden = true;
  goTo("s4");
}
function openLetter(){
  const env = $("envelope");
  // ignore the leftover click from the last story tap
  if (env.classList.contains("open") || performance.now() - letterShownAt < 600) return;
  env.classList.add("open");
  $("tapNote").hidden = true;
  opening = setTimeout(() => {
    env.hidden = true;
    $("letter").hidden = false;
    $("s4").scrollTop = 0;
    typeLetter();
    burst();
  }, 1700);
}
$("envelope").addEventListener("click", openLetter);

/* ---------- buttons ---------- */
$("storyBtn").addEventListener("click", startStory);
$("replayBtn").addEventListener("click", startStory);

/* ---------- music: starts on her first tap ---------- */
const audio = $("audio"), mute = $("mute");
let musicStarted = false, musicMissing = false;
audio.addEventListener("error", () => { musicMissing = true; mute.hidden = true; });
audio.volume = CONFIG.musicVolume;
if (CONFIG.music) audio.src = CONFIG.music;

function startMusic(){
  if (musicStarted || musicMissing) return;
  audio.play().then(() => { musicStarted = true; mute.hidden = false; }).catch(() => {});
}
["click", "touchend", "keydown"].forEach(ev => document.addEventListener(ev, startMusic, true));
mute.addEventListener("click", () => {
  audio.muted = !audio.muted;
  mute.classList.toggle("muted", audio.muted);
  mute.setAttribute("aria-label", audio.muted ? "Unmute music" : "Mute music");
});
document.addEventListener("visibilitychange", () => {
  if (!musicStarted) return;
  document.hidden ? audio.pause() : audio.play().catch(() => {});
});

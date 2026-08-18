/* CADENCE — app logic. No framework, no build step. */

// Demo data — all sample, no real users or measurements.
const NODES = [
  { id: "listener",  label: "listener",        x: 90,  y: 210, team: "core",     status: "ok",   latency: "1.2M" },
  { id: "discover",  label: "discover-feed",    x: 250, y: 210, team: "core",     status: "ok",   latency: "89ms" },
  { id: "recommend", label: "recommend-engine", x: 430, y: 90,  team: "core",     status: "ok",   latency: "45ms" },
  { id: "playlists", label: "playlists",        x: 430, y: 210, team: "library",  status: "ok",   latency: "32ms" },
  { id: "streaming", label: "streaming-api",    x: 430, y: 330, team: "playback", status: "warn", latency: "180ms" },
  { id: "artists",   label: "artist-catalog",   x: 600, y: 140, team: "library",  status: "ok",   latency: "28ms" },
  { id: "cache",     label: "audio-cache",      x: 600, y: 270, team: "core",     status: "ok",   latency: "3ms" },
  { id: "cdn",       label: "cdn-nodes",        x: 730, y: 330, team: "playback", status: "warn", latency: "290ms" },
  { id: "analytics", label: "listen-analytics", x: 600, y: 390, team: "insights", status: "ok",   latency: "15ms" },
];

const EDGES = [
  ["listener","discover"],["discover","recommend"],["discover","playlists"],
  ["playlists","streaming"],["playlists","artists"],["playlists","cache"],
  ["artists","cache"],["streaming","cdn"],["playlists","analytics"],
];

const outgoing = id => EDGES.filter(([f]) => f === id).map(([,t]) => t);
const incoming = id => EDGES.filter(([,t]) => t === id).map(([f]) => f);

const SCENARIOS = {
  streaming: {
    nodes: ["streaming","playlists","discover","listener","cdn"],
    edges: [["playlists","streaming"],["discover","playlists"],["listener","discover"],["streaming","cdn"]],
    text: "When the streaming API slows down, every listener trying to play a track through playlists or discover feels the lag — playback stutters, skips increase. The CDN nodes are highlighted too, as they're the likely upstream bottleneck.",
  },
  cache: {
    nodes: ["cache","playlists","artists"],
    edges: [["playlists","cache"],["artists","cache"]],
    text: "Only playlists and artist-catalog read from audio-cache. Listeners browsing the discover feed or checking analytics aren't affected — the impact radius is smaller than it feels.",
  },
  recommend: {
    nodes: ["recommend","discover","listener"],
    edges: [["discover","recommend"],["listener","discover"]],
    text: "If the recommendation engine goes down, the discover feed falls back to trending charts instead of personalized picks. Playback and playlists keep working — you just lose the magic.",
  },
};

const HEALTH = [
  { name: "listener",         status: "ok",   latency: "1.2M",  spark: [40,44,38,46,41,39,43,40] },
  { name: "discover-feed",    status: "ok",   latency: "89ms",  spark: [80,85,92,88,90,87,89,91] },
  { name: "recommend-engine", status: "ok",   latency: "45ms",  spark: [42,44,46,43,45,47,44,45] },
  { name: "playlists",        status: "ok",   latency: "32ms",  spark: [30,33,31,32,34,30,32,33] },
  { name: "streaming-api",    status: "warn", latency: "180ms", spark: [50,65,80,110,150,170,175,180] },
  { name: "artist-catalog",   status: "ok",   latency: "28ms",  spark: [26,28,27,29,28,26,28,27] },
  { name: "audio-cache",      status: "ok",   latency: "3ms",   spark: [3,4,3,3,4,3,3,4] },
  { name: "cdn-nodes",        status: "warn", latency: "290ms", spark: [80,100,140,190,240,270,280,290] },
  { name: "listen-analytics", status: "ok",   latency: "15ms",  spark: [12,14,13,15,14,12,14,15] },
];

// SVG helpers
const SVG_NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs) => { const n = document.createElementNS(SVG_NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
const byId = id => NODES.find(n => n.id === id);
const edgePath = (a, b) => { const mx = (a.x+b.x)/2, my = (a.y+b.y)/2 - 18; return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`; };

function renderMainMap(svg) {
  svg.innerHTML = "";
  const edgeEls = {}, nodeEls = {};
  EDGES.forEach(([fId, tId]) => {
    const p = el("path", { d: edgePath(byId(fId), byId(tId)), class: "map-edge", "data-from": fId, "data-to": tId });
    svg.appendChild(p); edgeEls[`${fId}>${tId}`] = p;
  });
  NODES.forEach(n => {
    const g = el("g", { class: "map-node", "data-id": n.id, tabindex: "0", role: "button", "aria-label": `${n.label}, ${n.status === "ok" ? "healthy" : "degraded"}` });
    g.appendChild(el("circle", { class: "node-ring", cx: n.x, cy: n.y, r: 8 }));
    g.appendChild(el("circle", { class: `node-status status-${n.status}`, cx: n.x, cy: n.y, r: 3 }));
    g.appendChild(el("text", { x: n.x, y: n.y - 16, "text-anchor": "middle" })).textContent = n.label;
    svg.appendChild(g); nodeEls[n.id] = g;
  });
  return { edgeEls, nodeEls };
}

function renderHeroMap(svg) {
  svg.innerHTML = "";
  EDGES.forEach(([fId, tId]) => svg.appendChild(el("path", { d: edgePath(byId(fId), byId(tId)), class: "map-edge" })));
  NODES.forEach(n => {
    const g = el("g", { class: "map-node" });
    g.appendChild(el("circle", { class: "node-ring", cx: n.x, cy: n.y, r: 8 }));
    g.appendChild(el("circle", { class: `node-status status-${n.status}`, cx: n.x, cy: n.y, r: 3 }));
    g.appendChild(el("text", { x: n.x, y: n.y - 16, "text-anchor": "middle" })).textContent = n.label;
    svg.appendChild(g);
  });
}

function renderNodeDetail(nodeId) {
  const panel = document.getElementById("nodeDetail");
  if (!nodeId) { panel.innerHTML = `<p class="node-detail-empty">Hover or focus a node to see what it talks to.</p>`; return; }
  const n = byId(nodeId), out = outgoing(nodeId), inn = incoming(nodeId);
  const sw = n.status === "ok" ? "Healthy" : n.status === "warn" ? "Degraded" : "Down";
  const sc = n.status === "ok" ? "var(--ok)" : n.status === "warn" ? "var(--warn)" : "var(--down)";
  panel.innerHTML = `
    <p class="node-detail-name"><span style="width:7px;height:7px;border-radius:50%;background:${sc};display:inline-block;"></span> ${n.label}</p>
    <div class="node-detail-row"><span>Status</span><span>${sw}</span></div>
    <div class="node-detail-row"><span>Latency (p95)</span><span>${n.latency}</span></div>
    <div class="node-detail-row"><span>Team</span><span>${n.team}</span></div>
    <div class="node-detail-row"><span>Feeds</span><span>${out.length ? out.join(", ") : "\u2014"}</span></div>
    <div class="node-detail-row"><span>Fed by</span><span>${inn.length ? inn.join(", ") : "\u2014"}</span></div>`;
}

function initMaps() {
  const heroSvg = document.getElementById("heroMapSvg");
  const mainSvg = document.getElementById("mainMapSvg");
  if (heroSvg) renderHeroMap(heroSvg);
  if (!mainSvg) return;
  const { edgeEls, nodeEls } = renderMainMap(mainSvg);
  let activeFilter = "all", activeScenario = "none";

  function setActiveNode(id) {
    Object.values(nodeEls).forEach(g => g.classList.remove("is-active"));
    Object.values(edgeEls).forEach(p => p.classList.remove("is-active"));
    renderNodeDetail(id);
    if (!id) return;
    nodeEls[id].classList.add("is-active");
    EDGES.forEach(([f, t]) => { if (f === id || t === id) edgeEls[`${f}>${t}`].classList.add("is-active"); });
  }

  Object.entries(nodeEls).forEach(([id, g]) => {
    g.addEventListener("mouseenter", () => setActiveNode(id));
    g.addEventListener("focus", () => setActiveNode(id));
    g.addEventListener("mouseleave", () => { if (activeScenario === "none") setActiveNode(null); });
    g.addEventListener("blur", () => { if (activeScenario === "none") setActiveNode(null); });
  });

  const chipGroup = document.getElementById("filterChips");
  chipGroup.addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    [...chipGroup.children].forEach(c => c.classList.toggle("is-active", c === btn));
    applyFilter();
  });

  function applyFilter() {
    NODES.forEach(n => nodeEls[n.id].classList.toggle("is-dim", activeFilter !== "all" && n.team !== activeFilter));
    EDGES.forEach(([f, t]) => edgeEls[`${f}>${t}`].classList.toggle("is-dim", activeFilter !== "all" && byId(f).team !== activeFilter && byId(t).team !== activeFilter));
  }

  function applyScenario(key) {
    activeScenario = key;
    Object.values(nodeEls).forEach(g => g.classList.remove("is-traced"));
    Object.values(edgeEls).forEach(p => p.classList.remove("is-warn", "is-active"));
    if (key === "none") { applyFilter(); renderNodeDetail(null); return; }
    const s = SCENARIOS[key];
    NODES.forEach(n => nodeEls[n.id].classList.toggle("is-dim", !s.nodes.includes(n.id)));
    EDGES.forEach(([f, t]) => {
      const inS = s.edges.some(([sf, st]) => sf === f && st === t);
      edgeEls[`${f}>${t}`].classList.toggle("is-dim", !inS);
      edgeEls[`${f}>${t}`].classList.toggle("is-warn", inS);
    });
    s.nodes.forEach(id => nodeEls[id].classList.add("is-traced"));
  }
  window.__contourApplyScenario = applyScenario;
}

function renderHealthGrid() {
  const grid = document.getElementById("healthGrid");
  if (!grid) return;
  grid.innerHTML = HEALTH.map(h => `
    <div class="health-row" data-status="${h.status}">
      <span class="health-name">${h.name}</span>
      <span class="health-spark" aria-hidden="true">${h.spark.map(v => `<i style="height:${Math.max(4, v / 3)}px"></i>`).join("")}</span>
      <span class="health-lat">${h.latency}</span>
    </div>`).join("");
}

function initTabs() {
  const tabs = [...document.querySelectorAll(".tab-btn")];
  const indicator = document.querySelector(".tab-indicator");
  const pos = btn => { indicator.style.width = `${btn.offsetWidth}px`; indicator.style.transform = `translateX(${btn.offsetLeft}px)`; };

  function activate(name) {
    tabs.forEach(t => {
      const m = t.dataset.tab === name;
      t.classList.toggle("is-active", m); t.setAttribute("aria-selected", String(m));
      if (m) pos(t);
    });
    document.querySelectorAll(".tab-panel").forEach(p => { const s = p.id === `panel-${name}`; p.hidden = !s; p.classList.toggle("is-active", s); });
  }
  tabs.forEach(t => t.addEventListener("click", () => activate(t.dataset.tab)));
  window.addEventListener("resize", () => { const c = tabs.find(t => t.classList.contains("is-active")); if (c) pos(c); });
  requestAnimationFrame(() => activate("map"));
}

function initScenarioPicker() {
  const picker = document.getElementById("scenarioPicker"), explain = document.getElementById("scenarioExplain");
  if (!picker) return;
  const defText = "Select a scenario to see its impact traced on the map above.";
  picker.addEventListener("click", e => {
    const btn = e.target.closest(".scenario-btn");
    if (!btn) return;
    const key = btn.dataset.scenario;
    [...picker.children].forEach(b => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-checked", String(b === btn)); });
    explain.textContent = key === "none" ? defText : SCENARIOS[key].text;
    if (typeof window.__contourApplyScenario === "function") window.__contourApplyScenario(key);
    const mapTab = document.getElementById("tab-map");
    if (mapTab && !mapTab.classList.contains("is-active")) mapTab.click();
  });
}

function initTheme() {
  const root = document.documentElement, toggle = document.getElementById("themeToggle");
  const initial = localStorage.getItem("contour-theme") || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.setAttribute("data-theme", initial);
  const upd = t => { toggle.setAttribute("aria-pressed", String(t === "light")); toggle.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme"); };
  upd(initial);
  toggle.addEventListener("click", () => { const n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); localStorage.setItem("contour-theme", n); upd(n); });
}

function initMobileNav() {
  const burger = document.getElementById("navBurger"), menu = document.getElementById("mobileMenu");
  burger.addEventListener("click", () => { const o = menu.classList.toggle("is-open"); burger.setAttribute("aria-expanded", String(o)); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Open menu"); }));
}

function initCtaButton() {
  const btn = document.getElementById("ctaButton"), note = document.getElementById("ctaNote");
  if (!btn) return;
  btn.addEventListener("click", () => {
    if (btn.classList.contains("is-loading")) return;
    btn.classList.add("is-loading"); btn.disabled = true;
    setTimeout(() => { btn.classList.remove("is-loading"); btn.disabled = false; note.textContent = "This is a portfolio demo \u2014 no account was created."; setTimeout(() => { note.textContent = ""; }, 6000); }, 900);
  });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".showcase-panel, .problem-col, .step, .feature-card, .scenario-picker, .cta-inner");
  targets.forEach(t => t.classList.add("reveal"));
  if (!("IntersectionObserver" in window)) { targets.forEach(t => t.classList.add("is-visible")); return; }
  const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); } }), { threshold: 0.15 });
  targets.forEach(t => obs.observe(t));
}

// Easter egg — Konami code
function initEasterEgg() {
  const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a","v","a"];
  let p = 0;
  window.addEventListener("keydown", e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === seq[p]) { p++; if (p === seq.length) { p = 0; triggerEasterEggPopup(); } } else { p = k === seq[0] ? 1 : 0; }
  });
}

function triggerEasterEggPopup() {
  document.getElementById("easterEggOverlay")?.remove();
  const overlay = Object.assign(document.createElement("div"), { id: "easterEggOverlay", className: "egg-overlay" });
  const img = Object.assign(document.createElement("img"), { src: "easter%20egg.avif", alt: "Easter egg discovered!", className: "egg-image" });
  const label = Object.assign(document.createElement("p"), { className: "egg-label", textContent: "Waypoint discovered" });
  overlay.append(img, label);
  document.body.appendChild(overlay);
  requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("is-visible")));
  overlay.addEventListener("click", () => { overlay.classList.remove("is-visible"); setTimeout(() => overlay.remove(), 600); });
  setTimeout(() => { if (document.body.contains(overlay)) { overlay.classList.remove("is-visible"); setTimeout(() => overlay.remove(), 600); } }, 4000);
}

// Floating emoji background
function initFloatingEmojis() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const emojis = ["🗺️","📍","🧭","🔗","⚡","🛡️","🌐","📡","🔍","🛰️","💡","🔧","📊","🌍"];
  const container = Object.assign(document.createElement("div"), { className: "floating-emojis" });
  container.setAttribute("aria-hidden", "true");
  document.body.appendChild(container);

  function spawn() {
    const e = Object.assign(document.createElement("span"), { className: "floating-emoji", textContent: emojis[Math.floor(Math.random() * emojis.length)] });
    const drift = -40 + Math.random() * 80, dur = 12000 + Math.random() * 18000, op = 0.08 + Math.random() * 0.14;
    e.style.cssText = `left:${Math.random()*100}%;font-size:${16+Math.random()*24}px;opacity:0;`;
    container.appendChild(e);
    const a = e.animate([
      { transform: "translateY(0) translateX(0) rotate(0deg)", opacity: 0 },
      { transform: `translateY(-15vh) translateX(${drift*.3}px) rotate(${drift}deg)`, opacity: op, offset: 0.1 },
      { transform: `translateY(-80vh) translateX(${drift}px) rotate(${drift*2}deg)`, opacity: op, offset: 0.85 },
      { transform: `translateY(-105vh) translateX(${drift*1.2}px) rotate(${drift*3}deg)`, opacity: 0 }
    ], { duration: dur, easing: "linear", fill: "forwards" });
    a.onfinish = () => e.remove();
  }
  for (let i = 0; i < 8; i++) setTimeout(spawn, Math.random() * 4000);
  setInterval(() => { if (container.children.length < 15) spawn(); }, 2200);
}

// Background Spark Animation
function initSparkBackground() {
  const container = document.getElementById('spark-container');
  const c = document.getElementById('spark-c');
  const c2 = document.getElementById('spark-c2');
  if (!container || !c || !c2) return;

  const cx = c.getContext('2d');
  const c2x = c2.getContext('2d');

  let mouseX = null;
  let mouseY = null;
  let active = false;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    active = true;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouseX = null;
    mouseY = null;
  });

  // Handle resizing
  function resize() {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    c2.width = window.innerWidth;
    c2.height = window.innerHeight;
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const particles = [];
  const maxParticles = 400; // Increased limit to accommodate all active sparks naturally

  class SparkParticle {
    constructor(x, y) {
      this.r = 4; // Reduced initial radius (original was 8)
      this.rStart = this.r;
      this.rIncrement = this.r * -0.01; // Dynamically scale shrink rate based on size (-0.04 per frame)
      this.x = x;
      this.y = y;

      const vxIsNegative = Math.random() < 0.5;
      const rand = (min, max) => Math.random() * (max - min) + min;

      this.vx = vxIsNegative ? rand(0, 50) * -0.1 : rand(0, 50) * 0.1;
      this.vxMult = rand(10, 20) * 0.1;
      this.vy = rand(-10, 10);
      this.vyMult = rand(2, 6) * -0.1;
      this.gravity = 0.8; // Gravity pulling sparks down
      
      this.hue = rand(30, 60); // Golden spark color range (orange/yellow)
      this.light = rand(50, 100);
      this.bounced = false;
    }

    update(canvasHeight) {
      this.r += this.rIncrement;
      this.x += this.vx;
      this.y += this.vy;

      if (this.vx === 0) this.vx++;
      if (this.vy === 0) this.vy++;

      // Bounce off bottom of the viewport
      if (this.y > canvasHeight - this.rStart) {
        if (!this.bounced) {
          this.vx *= this.vxMult;
        } else {
          this.vx *= 0.9;
        }
        this.bounced = true;
        this.vy *= this.vyMult;
        this.y = canvasHeight - this.rStart;
      }

      this.vy += this.gravity;
    }

    draw(ctx) {
      ctx.fillStyle = `hsla(${this.hue}, 100%, ${this.light}%, 1)`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0, this.r), 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  function loop() {
    requestAnimationFrame(loop);

    cx.clearRect(0, 0, c.width, c.height);
    c2x.clearRect(0, 0, c2.width, c2.height);

    // Emit sparks from cursor
    if (active) {
      const spawnX = mouseX !== null ? mouseX : c.width / 2;
      const spawnY = mouseY !== null ? mouseY : c.height / 2;

      // Maintain a continuous stream of sparks by shifting out the oldest when capped
      for (let i = 0; i < 2; i++) {
        if (particles.length >= maxParticles) {
          particles.shift();
        }
        particles.push(new SparkParticle(spawnX, spawnY));
      }
    }

    cx.globalCompositeOperation = 'lighter';
    c2x.globalCompositeOperation = 'lighter';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update(c.height);

      if (p.r <= 0) {
        particles.splice(i, 1);
        continue;
      }

      p.draw(cx);
      p.draw(c2x);
    }
  }

  requestAnimationFrame(loop);
}

// Init
document.addEventListener("DOMContentLoaded", () => {
  initTheme(); initMobileNav(); initMaps(); renderHealthGrid();
  initTabs(); initScenarioPicker(); initCtaButton();
  initScrollReveal(); initEasterEgg(); initFloatingEmojis();
  initSparkBackground();
});

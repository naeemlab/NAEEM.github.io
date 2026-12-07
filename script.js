/* =====================================================================
   script.js — controls how the site BEHAVES: top bar, menu, dark/light mode, animations
   ===================================================================== */

/* 1) SETTINGS — safe to edit ---------------------------------------- */
const SITE = {
  logoIcon: "fa-cubes",     // Font Awesome icon as the logo. Leave "" for none
  showName: false,          // true = show the name text next to the logo
  name: "",                 // text logo, top-left
  logoImage: "",                 // e.g. "assets/images/logo.png" — when filled, the image replaces the text
  topButtons: 4,                 // how many pages show as buttons; the rest go inside the ☰ menu
  startTheme: "dark",            // "dark" or "light" for a first-time visitor (a returning visitor keeps their own choice)
  iconInDarkMode:  '<i class="fa-solid fa-sun"></i>',    // shown while the site is dark (click → light)
  iconInLightMode: '<i class="fa-solid fa-moon"></i>',   // shown while the site is light (click → dark)
  // own image instead:  '<img src="assets/icons/sun.png" width="22" alt="">'
  footer: "© 2026 Naeem. All rights reserved."
};

const PAGES = [                  // [file name, menu text, menu icon]. The ORDER here is the menu order.
  ["index.html",         "Home",          "fa-house"],
  ["about.html",         "About",         "fa-user"],
  ["academics.html",     "Academics",     "fa-graduation-cap"],
  ["skills.html",        "Skills",        "fa-screwdriver-wrench"],
  ["projects.html",      "Projects",      "fa-diagram-project"],
  ["research.html",      "Research",      "fa-flask"],
  ["publications.html",  "Publications",  "fa-book-open"],
  ["presentations.html", "Presentations", "fa-person-chalkboard"],
  ["contact.html",       "Contact",       "fa-envelope"]
];

/* 2) THEME — runs at once so the page never flashes the wrong colors -- */
const root = document.documentElement;
root.dataset.theme = localStorage.getItem("theme") || SITE.startTheme;   // the browser remembers the last choice

/* 3) BUILD THE PAGE PARTS after the HTML has loaded ------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const current = (location.pathname.split("/").pop() || "index").replace(".html", "");
  const link = (p, icon, cls = "") =>
    `<a href="${p[0]}" class="${cls}${p[0].replace(".html", "") === current ? " active" : ""}">` +
    `${icon ? `<i class="fa-solid ${p[2]}"></i>` : ""}${p[1]}</a>`;

  // top bar: logo (left) · first pages as buttons · light/dark button · ☰ menu (right)
  const logo =
  (SITE.logoImage ? `<img src="${SITE.logoImage}" alt="">` : "") +
  (SITE.logoIcon  ? `<i class="fa-solid ${SITE.logoIcon}"></i>` : "") +
  (SITE.showName  ? `<span>${SITE.name}</span>` : "");
  document.getElementById("site-header").innerHTML = `
    <nav class="nav">
      <a href="index.html" class="logo">${logo}</a>
      <div class="nav-right">
        <div class="nav-links">${PAGES.slice(0, SITE.topButtons).map(p => link(p, false)).join("")}</div>
        <button class="icon-btn" id="theme-btn" aria-label="Switch light or dark mode"></button>
        <button class="icon-btn" id="menu-btn" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
      </div>
      <div class="menu" id="menu">${PAGES.map((p, i) => link(p, true, i < SITE.topButtons ? "dup" : "")).join("")}</div>
    </nav>`;
  document.getElementById("site-footer").innerHTML = `<p>${SITE.footer}</p>`;

  // light / dark button
  const themeBtn = document.getElementById("theme-btn");
  const showIcon = () => { themeBtn.innerHTML = root.dataset.theme === "dark" ? SITE.iconInDarkMode : SITE.iconInLightMode; };
  showIcon();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    showIcon();
  });

  // ☰ menu: open on click, close when clicking elsewhere
  const menu = document.getElementById("menu");
  document.getElementById("menu-btn").addEventListener("click", () => menu.classList.toggle("open"));
  document.addEventListener("click", e => { if (!e.target.closest(".nav")) menu.classList.remove("open"); });

  // blocks marked class="reveal" fade in when they scroll into view
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // typing effect (Home page): words come from data-words in index.html
  const typed = document.getElementById("typed");
  if (typed) {
    const words = typed.dataset.words.split(",");
    let w = 0, c = 0, erasing = false;
    (function tick() {
      typed.textContent = words[w].slice(0, c);
      if (!erasing && c === words[w].length) { erasing = true; return setTimeout(tick, 1400); }   // pause on a finished word
      if (erasing && c === 0) { erasing = false; w = (w + 1) % words.length; }
      c += erasing ? -1 : 1;
      setTimeout(tick, erasing ? 45 : 90);                                                       // typing / erasing speed (ms)
    })();
  }
});

/* 4) BACKGROUND ANIMATION: slow rotating crystals and molecules behind everything */
const BG = {
  opacity: 0.18,   // strength: 0 = invisible, 1 = full. Keep it low so text stays easy to read
  speed: 1,        // 1 = normal, 0.5 = half speed, 2 = double speed
  items: [         // shape: "crystal" or "benzene" · x, y: position on screen (0 to 1) · size: 1 = normal · orbit: pixels of circular drift
    { shape: "crystal", x: 0.85, y: 0.22, size: 1.0, orbit: 40 },
    { shape: "benzene", x: 0.12, y: 0.62, size: 1.2, orbit: 30 },
    { shape: "crystal", x: 0.62, y: 0.88, size: 0.7, orbit: 25 }
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  // shapes: points [x, y, z, atom size] and bonds [point A, point B]
  const crystalP = [], crystalB = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) crystalP.push([i, j, k, 1]);
  crystalP.forEach((a, m) => crystalP.forEach((b, n) => {
    if (n > m && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 1) crystalB.push([m, n]);
  }));
  const ringP = [], ringB = [];                       // benzene: 6 carbons in a ring + 6 hydrogens
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ringP.push([Math.cos(a), Math.sin(a), 0, 1.6]); }
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ringP.push([1.8 * Math.cos(a), 1.8 * Math.sin(a), 0, 0.8]); ringB.push([i, i + 6], [i, (i + 1) % 6]); }
  const SHAPES = { crystal: { p: crystalP, b: crystalB, unit: 70 }, benzene: { p: ringP, b: ringB, unit: 55 } };   // unit = size in pixels

  // the canvas sits behind everything (z-index -1)
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let W, H;
  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); addEventListener("resize", resize);

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const color = getComputedStyle(root).getPropertyValue("--accent").trim();   // follows light/dark mode. Or write "#071736"
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 1.2;
    const time = t * 0.001 * BG.speed;
    BG.items.forEach((it, n) => {
      const s = SHAPES[it.shape];
      const ay = time * 0.35 * (n % 2 ? -1 : 1) + n;                 // spin around the vertical axis (alternates direction)
      const ax = 0.7 + Math.sin(time * 0.2 + n) * 0.3;               // gentle tilt
      const [sinY, cosY, sinX, cosX] = [Math.sin(ay), Math.cos(ay), Math.sin(ax), Math.cos(ax)];
      const ox = it.x * W + Math.cos(time * 0.25 + n * 2) * it.orbit;   // orbit: slow circular drift
      const oy = it.y * H + Math.sin(time * 0.25 + n * 2) * it.orbit;
      const u = s.unit * it.size * Math.min(1, Math.max(0.55, Math.min(W, H) / 700));
      const pts = s.p.map(([x, y, z, r]) => {
        const x1 = x * cosY + z * sinY, z1 = -x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
        const k = 6 / (6 - z2);                                        // perspective: near atoms look bigger
        return { x: ox + x1 * u * k, y: oy + y1 * u * k, k, r, a: 0.6 + 0.4 * Math.max(-1, Math.min(1, z2 / 2)) };
      });
      ctx.globalAlpha = BG.opacity * 0.7;                              // bonds
      ctx.beginPath();
      s.b.forEach(([a, b]) => { ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); });
      ctx.stroke();
      pts.forEach(p => {                                               // atoms
        ctx.globalAlpha = BG.opacity * p.a;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3.2 * p.r * p.k, 0, 6.2832); ctx.fill();
      });
    });
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;   // respects "reduce motion" settings
  (function loop(t) { draw(t); if (!still) requestAnimationFrame(loop); })(0);
})

/* 7) HOME TOOLS: copies the boxes marked data-home from skills.html into the home page */
document.addEventListener("DOMContentLoaded", async () => {
  const target = document.getElementById("home-tools");
  if (!target) return;   // only runs on the page that has the container
  try {
    const html = await (await fetch("skills.html")).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    doc.querySelectorAll(".mini[data-home]").forEach(box => {
      target.appendChild(document.importNode(box, true));
    });
  } catch (err) {
    console.warn("Home tools: could not read skills.html. Open the site with Live Server.", err);
  }
});

/* 8) LIGHT-UP BORDERS: the light starts where the cursor entered a box and runs round the border back to that point */
const GLOW_SEL = ".card, .mini, .tile, .cert-box";
const GLOW_MS = 1400;                 // how long one lap takes, in milliseconds
const glowRun = new WeakMap();        // remembers the running animation for each box

document.addEventListener("pointerover", e => {
  const el = e.target.closest(GLOW_SEL);
  if (!el || el.contains(e.relatedTarget)) return;   // ignore moves inside the same box
  const r = el.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  el.style.setProperty("--start", (Math.atan2(dx, -dy) * 180 / Math.PI) + "deg");   // entry point: 0deg = top, clockwise
  el.style.setProperty("--sweep", "0deg");
  el.classList.add("lit");
  cancelAnimationFrame(glowRun.get(el));
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / GLOW_MS);
    el.style.setProperty("--sweep", (p * 360) + "deg");
    if (p < 1) glowRun.set(el, requestAnimationFrame(step));
  };
  glowRun.set(el, requestAnimationFrame(step));
});

document.addEventListener("pointerout", e => {
  const el = e.target.closest(GLOW_SEL);
  if (!el || el.contains(e.relatedTarget)) return;   // still inside the box
  cancelAnimationFrame(glowRun.get(el));
  el.classList.remove("lit");
});








/* 6) ROBOTS: a 3D white robot in dark mode and a 3D black robot in light mode. They fly after the cursor and react to clicks */
const ROBOTS = {
  enabled: true,
  size: 74,              // body height in pixels (the flame adds about 10 more). Keep the total at 85–90 or less
  follow: 5,             // how fast they chase the cursor: 2 = lazy, 10 = quick
  offsetPx: 46,          // how far they sit to the right of and above the cursor
  wobblePx: 34,          // how wide their flying loop is
  hopPx: 14,             // how high they jump on click
  reactMs: 1000,         // how long the smile or anger lasts
  navDelay: 350          // ms to wait before a link opens, so the reaction can be seen (0 = instant)
};
// when the cursor is on any of these, the robots slip behind the text
const ROBOT_UNDER = "h1, h2, h3, h4, p, li, span, label, blockquote, figcaption, td, th, .btn, .nav, .lb-bar";

document.addEventListener("DOMContentLoaded", () => {
  if (!ROBOTS.enabled || matchMedia("(pointer: coarse)").matches) return;   // no robots on touch screens
  const s = document.createElement("script");
  s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";   // the 3D engine
  s.onload = startRobots;
  s.onerror = () => console.warn("Robots: the 3D engine did not load. Check your internet connection.");
  document.head.appendChild(s);
});

function startRobots() {
  /* stage: one transparent full-screen layer that both robots are drawn on */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.id = "robot-stage";
  document.body.appendChild(renderer.domElement);
  const stage = renderer.domElement;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  camera.updateMatrixWorld();
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(3, 4, 6);
  scene.add(new THREE.AmbientLight(0xffffff, 0.8), sun);

  /* colours: read from your CSS variables, so the robots follow your font and background colours */
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden";
  document.body.appendChild(probe);
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cssColor = name => {
    probe.style.color = `var(${name})`;
    pen.fillStyle = "#000";
    pen.fillStyle = getComputedStyle(probe).color;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
    return new THREE.Color(r / 255, g / 255, b / 255);
  };
  const M = {
    shell: new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.15 }),   // main body: your font colour
    paper: new THREE.MeshStandardMaterial({ roughness: 0.5 }),                     // screens and whites: your background colour
    joint: new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.5 }),    // grey parts in between
    glow:  new THREE.MeshBasicMaterial(),                                          // lights and eyes: your accent colour
    shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    anger: new THREE.MeshBasicMaterial({ color: 0xff5a5f })                        // angry brows and frown (fixed red)
  };
  const applyPalette = () => {
    const text = cssColor("--text"), bg = cssColor("--bg");
    M.shell.color.copy(text);
    M.paper.color.copy(bg);
    M.joint.color.copy(text).lerp(bg, 0.45);
    M.glow.color.copy(cssColor("--accent"));
  };
  applyPalette();
  new MutationObserver(applyPalette).observe(root, { attributes: true, attributeFilter: ["data-theme"] });   // recolour on the sun/moon button

  /* builder helpers */
  const add = (parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...p);
    m.rotation.set(...r);
    m.scale.set(...s);
    parent.add(m);
    return m;
  };
  // an eye: a ball with a pupil on its front. The ball turns to face the cursor
  const eye = (parent, x, y, z, r, ballMat, pupilMat, pupilR, shineR) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    const ball = add(g, new THREE.SphereGeometry(r, 24, 16), ballMat);
    add(g, new THREE.SphereGeometry(pupilR, 16, 12), pupilMat, [0, 0, r * 0.8]);
    if (shineR) add(g, new THREE.SphereGeometry(shineR, 12, 8), M.shine, [pupilR * 0.4, pupilR * 0.45, r * 0.8 + pupilR * 0.6]);
    return { group: g, ball };
  };
  // height of a robot without its flame, used to size it in pixels
  const heightOf = (R, flame) => {
    const box = new THREE.Box3();
    R.children.forEach(c => { if (c !== flame) box.expandByObject(c); });
    return box.max.y - box.min.y;
  };

  /* white robot (dark mode): glowing eyes, a smile, antennae, side pods and a jet flame */
  function buildWhite() {
    const R = new THREE.Group();
    const head = new THREE.Group();
    head.position.set(0, 0.2, 0);
    R.add(head);
    add(head, new THREE.SphereGeometry(0.62, 32, 24), M.shell, [0, 0, 0], [0, 0, 0], [1.15, 0.9, 0.95]);     // head
    add(head, new THREE.SphereGeometry(0.5, 32, 24), M.paper, [0, 0.05, 0.5], [0, 0, 0], [0.9, 0.62, 0.22]);  // dark visor
    const eyeL = eye(head, -0.25, 0.1, 0.56, 0.17, M.glow, M.paper, 0.085, 0.035);
    const eyeR = eye(head, 0.25, 0.1, 0.56, 0.17, M.glow, M.paper, 0.085, 0.035);
    const smile = add(head, new THREE.TorusGeometry(0.14, 0.03, 8, 24, Math.PI), M.glow, [0, -0.16, 0.6], [0, 0, Math.PI]);
    add(head, new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), M.shell, [-0.42, 0.78, 0], [0, 0, 0.25]);   // antennae
    add(head, new THREE.SphereGeometry(0.06, 16, 12), M.glow, [-0.47, 1.0, 0]);
    add(head, new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), M.shell, [0.5, 0.72, 0], [0, 0, -0.2]);
    add(head, new THREE.SphereGeometry(0.05, 16, 12), M.paper, [0.56, 0.9, 0]);
    for (const x of [-0.78, 0.78]) {   // side pods with glowing rings
      add(head, new THREE.CylinderGeometry(0.2, 0.2, 0.22, 24), M.shell, [x, -0.12, 0], [0, 0, Math.PI / 2]);
      add(head, new THREE.CylinderGeometry(0.11, 0.11, 0.03, 24), M.glow, [x * 1.15, -0.12, 0], [0, 0, Math.PI / 2]);
    }
    add(R, new THREE.SphereGeometry(0.48, 28, 20), M.shell, [0, -0.85, 0], [0, 0, 0], [1.05, 0.9, 0.9]);     // body
    add(R, new THREE.TorusGeometry(0.14, 0.035, 10, 24), M.glow, [0, -0.8, 0.45]);                            // chest ring
    add(R, new THREE.SphereGeometry(0.07, 14, 10), M.glow, [0, -0.8, 0.47]);
    for (const side of [-1, 1]) {   // arms with joints
      add(R, new THREE.SphereGeometry(0.12, 16, 12), M.joint, [side * 0.56, -0.72, 0]);
      add(R, new THREE.CylinderGeometry(0.13, 0.11, 0.5, 16), M.shell, [side * 0.66, -1.0, 0.05], [0, 0, side * 0.18]);
      add(R, new THREE.SphereGeometry(0.15, 16, 12), M.joint, [side * 0.74, -1.3, 0.1]);
    }
    for (const x of [-0.28, 0.28]) {   // legs with glowing feet
      add(R, new THREE.CylinderGeometry(0.18, 0.2, 0.42, 20), M.shell, [x, -1.5, 0]);
      add(R, new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20), M.glow, [x, -1.73, 0]);
    }
    const flame = add(R, new THREE.ConeGeometry(0.12, 0.34, 16), M.glow, [0, -2.0, 0], [Math.PI, 0, 0]);
    return {
      group: R, flame, h: heightOf(R, flame), shake: false,
      eyes: [eyeL.group, eyeR.group],
      react(m) {   // smile: bigger smile and happy squint
        smile.scale.set(1 + 0.4 * m, 1 + 0.6 * m, 1);
        eyeL.ball.scale.y = eyeR.ball.scale.y = 1 - 0.35 * m;
      }
    };
  }

  /* black robot (light mode): round eyes with pupils, a silver face rim, red angry brows on click */
  function buildBlack() {
    const R = new THREE.Group();
    const head = new THREE.Group();
    head.position.set(0, 0.2, 0);
    R.add(head);
    add(head, new THREE.SphereGeometry(0.68, 32, 24), M.shell, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 0.95]);     // glossy head
    add(head, new THREE.TorusGeometry(0.5, 0.02, 8, 40), M.joint, [0, 0.05, 0.63], [0, 0, 0], [1.2, 1, 1]);   // silver rim
    const eyeL = eye(head, -0.27, 0.06, 0.5, 0.15, M.paper, M.shell, 0.075, 0);
    const eyeR = eye(head, 0.27, 0.06, 0.5, 0.15, M.paper, M.shell, 0.075, 0);
    const dash = add(head, new THREE.BoxGeometry(0.14, 0.035, 0.03), M.paper, [0, -0.2, 0.66]);              // small mouth
    const frown = add(head, new THREE.TorusGeometry(0.13, 0.03, 8, 24, Math.PI), M.anger, [0, -0.34, 0.66]);  // angry mouth
    const brows = new THREE.Group();
    brows.scale.setScalar(0.001);                                                                             // hidden until angry
    head.add(brows);
    add(brows, new THREE.BoxGeometry(0.2, 0.05, 0.04), M.anger, [-0.27, 0.3, 0.66], [0, 0, -0.5]);
    add(brows, new THREE.BoxGeometry(0.2, 0.05, 0.04), M.anger, [0.27, 0.3, 0.66], [0, 0, 0.5]);
    for (const x of [-0.78, 0.78]) {   // silver side discs
      add(head, new THREE.CylinderGeometry(0.2, 0.2, 0.2, 24), M.joint, [x, -0.05, 0], [0, 0, Math.PI / 2]);
    }
    add(R, new THREE.SphereGeometry(0.42, 28, 20), M.shell, [0, -0.85, 0], [0, 0, 0], [1.05, 0.9, 0.9]);      // body
    add(R, new THREE.CylinderGeometry(0.19, 0.19, 0.05, 24), M.paper, [0, -0.85, 0.42], [Math.PI / 2, 0, 0]);  // chest eye
    add(R, new THREE.CylinderGeometry(0.09, 0.09, 0.06, 20), M.shell, [0, -0.85, 0.44], [Math.PI / 2, 0, 0]);
    for (const side of [-1, 1]) {   // arms with joints
      add(R, new THREE.SphereGeometry(0.11, 16, 12), M.joint, [side * 0.5, -0.7, 0]);
      add(R, new THREE.CylinderGeometry(0.1, 0.09, 0.5, 14), M.shell, [side * 0.6, -1.02, 0.05], [0, 0, side * 0.2]);
      add(R, new THREE.SphereGeometry(0.13, 16, 12), M.joint, [side * 0.72, -1.3, 0.1]);
    }
    for (const x of [-0.28, 0.28]) {   // legs and feet
      add(R, new THREE.CylinderGeometry(0.2, 0.22, 0.42, 20), M.joint, [x, -1.48, 0]);
      add(R, new THREE.CylinderGeometry(0.25, 0.25, 0.08, 20), M.shell, [x, -1.72, 0]);
    }
    const flame = add(R, new THREE.ConeGeometry(0.12, 0.34, 16), M.glow, [0, -2.0, 0], [Math.PI, 0, 0]);
    return {
      group: R, flame, h: heightOf(R, flame), shake: true,
      eyes: [eyeL.group, eyeR.group],
      react(m) {   // anger: brows and frown appear, eyes narrow, body shakes
        brows.scale.setScalar(Math.max(m, 0.001));
        frown.scale.setScalar(Math.max(m, 0.001));
        dash.scale.setScalar(Math.max(1 - m, 0.001));
        eyeL.ball.scale.y = eyeR.ball.scale.y = 1 - 0.5 * m;
      }
    };
  }

  /* state */
  const robots = { dark: buildWhite(), light: buildBlack() };   // dark mode → white robot, light mode → black robot
  const pos = new THREE.Vector3(), prev = new THREE.Vector3(), aim = new THREE.Vector3(), cursor = new THREE.Vector3();
  const ndc = new THREE.Vector3(), dir = new THREE.Vector3();
  let px = 0, py = 0, present = false, presence = 0;     // cursor position; the robots fade in once it moves
  let shown = null, popT = 1;                             // which robot is showing, and its pop-in progress
  let vx = 0, vy = 0, yaw = 0, pitch = 0, roll = 0;       // flight state
  let mood = 0, moodUntil = 0, hopT = 1;                  // click reaction and jump (1 = resting)
  let vw = 1, vh = 1;                                     // viewport size without scrollbars
  const SPEED = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.3 : 1;   // calmer if you asked for less motion

  addEventListener("pointermove", e => {
    px = e.clientX; py = e.clientY; present = true;
    stage.classList.toggle("under", !!e.target.closest(ROBOT_UNDER));   // on text: slip behind it
  });
  document.documentElement.addEventListener("mouseleave", () => { present = false; });
  addEventListener("click", e => {
    moodUntil = performance.now() + ROBOTS.reactMs;   // white robot smiles, black robot gets angry
    hopT = 0;                                          // and jumps
    const a = e.target.closest("a[href]");
    if (a && ROBOTS.navDelay && !e.defaultPrevented && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
        && !a.target && !a.hasAttribute("download") && a.origin === location.origin && a.getAttribute("href")[0] !== "#") {
      e.preventDefault();                              // wait a moment so the reaction can be seen
      setTimeout(() => { location.href = a.href; }, ROBOTS.navDelay);
    }
  });

  const resize = () => {
    vw = document.documentElement.clientWidth;
    vh = document.documentElement.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener("resize", resize);

  // screen pixel → point on the flight plane (z = 0)
  const pointerToPlane = (x, y, out) => {
    ndc.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1, 0.5).unproject(camera);
    dir.copy(ndc).sub(camera.position).normalize();
    return out.copy(camera.position).addScaledVector(dir, -camera.position.z / dir.z);
  };

  /* the animation loop */
  let last = performance.now();
  const frame = now => {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)) * SPEED;   // seconds since the last frame
    const t = (now / 1000) * SPEED;
    last = now;

    // show the white robot in dark mode and the black robot in light mode
    const want = root.dataset.theme === "light" ? "light" : "dark";
    if (want !== shown) {
      shown = want;
      for (const key in robots) robots[key].group.visible = key === want;
      popT = 0;
    }
    const bot = robots[shown];
    popT = Math.min(1, popT + dt * 3);
    const pop = 1 - Math.pow(1 - popT, 3);
    presence += ((present ? 1 : 0) - presence) * (1 - Math.exp(-dt * 8));

    // flying: a small loop just above and to the right of the cursor
    pointerToPlane(px, py, cursor);
    const wpp = (2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360)) / vh;   // world units per pixel
    const loop = t * 0.9;
    aim.set(
      cursor.x + (Math.cos(loop) * ROBOTS.wobblePx + ROBOTS.offsetPx) * wpp,
      cursor.y + (Math.sin(loop * 1.7) * ROBOTS.wobblePx * 0.6 + ROBOTS.offsetPx * 0.8) * wpp,
      0
    );
    prev.copy(pos);
    pos.lerp(aim, 1 - Math.exp(-dt * ROBOTS.follow));
    const inv = 1 / Math.max(dt, 1e-4);
    vx += ((pos.x - prev.x) * inv - vx) * 0.2;
    vy += ((pos.y - prev.y) * inv - vy) * 0.2;

    // tilt and turn with the movement, like a flying insect
    const turn = 1 - Math.exp(-dt * 6);
    yaw   += (THREE.MathUtils.clamp(vx * 0.12 + (cursor.x - pos.x) * 0.3, -0.7, 0.7) - yaw) * turn;
    pitch += (THREE.MathUtils.clamp(-vy * 0.1, -0.4, 0.4) + Math.sin(t * 2.2) * 0.08 - pitch) * turn;
    roll  += (THREE.MathUtils.clamp(-vx * 0.1, -0.5, 0.5) + Math.sin(t * 3.1) * 0.06 - roll) * turn;

    // click reaction: smile or anger, plus a jump
    mood += ((performance.now() < moodUntil ? 1 : 0) - mood) * (1 - Math.exp(-dt * 10));
    bot.react(mood);
    hopT = Math.min(1, hopT + dt * 2.2);
    const hop = hopT < 1 ? Math.sin(hopT * Math.PI) * ROBOTS.hopPx * wpp : 0;
    const bob = Math.sin(t * 2.4) * 0.04;
    const shake = bot.shake ? Math.sin(t * 60) * 0.03 * mood : 0;

    const g = bot.group;
    g.position.set(pos.x, pos.y + bob + hop, 0);
    g.rotation.set(pitch, yaw, roll + shake);
    g.scale.setScalar(Math.max(((ROBOTS.size * wpp) / bot.h) * pop * presence, 1e-4));   // always ROBOTS.size pixels tall
    bot.flame.scale.set(1, 0.75 + 0.25 * Math.sin(t * 30) * Math.sin(t * 13), 1);       // flickering flame

    // eyes: each eye turns to face the cursor tip, whatever angle the robot is at
    g.updateMatrixWorld(true);
    bot.eyes.forEach(e => e.lookAt(cursor));

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}





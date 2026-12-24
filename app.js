const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const root = document.documentElement;
const motionToggle = document.querySelector("#motion-toggle");
const heroPortrait = document.querySelector(".hero-portrait");
const portraitImage = heroPortrait?.querySelector("img");
const portraitCanvas = heroPortrait?.querySelector(".portrait-particles");
const scrollProgress = document.querySelector(".scroll-progress");
let setPortraitMotion = () => {};
let setPlaygroundMotion = () => {};
let setCustomCursor = () => {};

function closeMenu() {
  if (!menuButton || !nav) return;
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
}

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("open", open);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (menuButton.getAttribute("aria-expanded") === "true" && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let motionEnabled = !prefersReducedMotion;
try {
  const savedMotion = localStorage.getItem("pratham-portfolio-motion");
  if (savedMotion === "on" || savedMotion === "off") motionEnabled = savedMotion === "on";
} catch (_) {
  // Motion preferences stay in memory when storage is unavailable.
}

function updateMotionControl() {
  root.dataset.motion = motionEnabled ? "on" : "off";
  setPortraitMotion(motionEnabled);
  setCustomCursor(motionEnabled);
  if (!motionToggle) return;
  motionToggle.setAttribute("aria-pressed", String(motionEnabled));
  motionToggle.setAttribute("aria-label", motionEnabled ? "Pause page motion" : "Play page motion");
  motionToggle.innerHTML = `<span aria-hidden="true">${motionEnabled ? "Ⅱ" : "▶"}</span> Motion ${motionEnabled ? "on" : "off"}`;
  if (!motionEnabled) document.querySelectorAll("[data-reveal]").forEach((item) => item.classList.add("is-visible"));
}

updateMotionControl();
motionToggle?.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  updateMotionControl();
  try { localStorage.setItem("pratham-portfolio-motion", motionEnabled ? "on" : "off"); } catch (_) { /* no-op */ }
});

const customCursor = document.querySelector(".custom-cursor");
const supportsCustomCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
let cursorFrame = 0;
let cursorX = 0;
let cursorY = 0;
setCustomCursor = (enabled) => {
  const active = enabled && supportsCustomCursor;
  root.dataset.customCursor = active ? "on" : "off";
  if (!active) customCursor?.classList.remove("is-visible", "is-hovering", "is-pressed");
};
if (customCursor && supportsCustomCursor) {
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || root.dataset.customCursor !== "on") return;
    cursorX = event.clientX;
    cursorY = event.clientY;
    if (cursorFrame) return;
    cursorFrame = requestAnimationFrame(() => {
      customCursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
      customCursor.classList.add("is-visible");
      cursorFrame = 0;
    });
  }, { passive: true });
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType && event.pointerType !== "mouse") return;
    customCursor.classList.toggle("is-hovering", Boolean(event.target.closest("a, button, [role='button']")));
  }, { passive: true });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") customCursor.classList.add("is-pressed");
  }, { passive: true });
  document.addEventListener("pointerup", () => customCursor.classList.remove("is-pressed"), { passive: true });
  document.documentElement.addEventListener("pointerleave", () => customCursor.classList.remove("is-visible"));
}
setCustomCursor(motionEnabled);

let portraitFrame = 0;
let portraitParticles = [];
let portraitContext = null;
let portraitSize = { width: 0, height: 0, ratio: 1 };

function clearPortraitParticles() {
  if (portraitFrame) cancelAnimationFrame(portraitFrame);
  portraitFrame = 0;
  heroPortrait?.classList.remove("is-particles", "is-settled");
  if (portraitContext && portraitCanvas) {
    portraitContext.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);
  }
}

function createPortraitParticles() {
  if (!heroPortrait || !portraitImage || !portraitCanvas) return null;
  const bounds = portraitCanvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width));
  const height = Math.max(1, Math.round(bounds.height));
  const ratio = Math.min(window.devicePixelRatio || 1, 1.4);
  portraitCanvas.width = Math.round(width * ratio);
  portraitCanvas.height = Math.round(height * ratio);
  portraitContext = portraitCanvas.getContext("2d", { alpha: true, desynchronized: true }) || portraitCanvas.getContext("2d");
  if (!portraitContext) return null;
  portraitContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  portraitSize = { width, height, ratio };

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = width;
  sampleCanvas.height = height;
  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  if (!sampleContext) return null;
  const scale = Math.max(width / portraitImage.naturalWidth, height / portraitImage.naturalHeight);
  const drawWidth = portraitImage.naturalWidth * scale;
  const drawHeight = portraitImage.naturalHeight * scale;
  sampleContext.drawImage(portraitImage, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
  const pixels = sampleContext.getImageData(0, 0, width, height).data;
  const step = Math.max(6, Math.min(9, Math.round(Math.min(width, height) / 82)));
  let seed = 173;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const points = [];

  for (let y = step * 0.5; y < height; y += step) {
    for (let x = step * 0.5; x < width; x += step) {
      const offset = (Math.floor(y) * width + Math.floor(x)) * 4;
      const alpha = pixels[offset + 3] / 255;
      if (alpha < 0.12) continue;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      const shade = Math.round(26 + luminance * 0.88);
      points.push({
        x,
        y,
        startX: x + (random() - 0.5) * width * 0.34,
        startY: y + (random() - 0.5) * height * 0.26,
        delay: random() * 210 + Math.abs(y / height - 0.45) * 110,
        radius: step * (0.17 + luminance / 255 * 0.18),
        alpha: alpha * (0.72 + luminance / 255 * 0.25),
        color: `rgb(${shade} ${shade} ${shade})`
      });
    }
  }
  return points;
}

async function startPortraitParticles() {
  if (!motionEnabled || !heroPortrait || !portraitImage || !portraitCanvas) return;
  if (portraitFrame) cancelAnimationFrame(portraitFrame);
  try { await portraitImage.decode(); } catch (_) { /* the image fallback remains visible */ }
  if (!motionEnabled || !portraitImage.naturalWidth) return;
  portraitParticles = createPortraitParticles() || [];
  if (!portraitParticles.length) return;
  heroPortrait.classList.remove("is-settled");
  heroPortrait.classList.add("is-particles");

  const duration = 1480;
  const started = performance.now();
  const frame = (now) => {
    if (!motionEnabled || !portraitContext) {
      portraitFrame = 0;
      return;
    }
    const elapsed = now - started;
    portraitContext.clearRect(0, 0, portraitSize.width, portraitSize.height);
    for (const particle of portraitParticles) {
      const progress = Math.max(0, Math.min(1, (elapsed - particle.delay) / duration));
      const ease = 1 - Math.pow(1 - progress, 3);
      const x = particle.startX + (particle.x - particle.startX) * ease;
      const y = particle.startY + (particle.y - particle.startY) * ease;
      portraitContext.globalAlpha = particle.alpha * Math.min(1, progress * 3.2);
      portraitContext.fillStyle = particle.color;
      portraitContext.beginPath();
      portraitContext.arc(x, y, particle.radius * (0.42 + ease * 0.58), 0, Math.PI * 2);
      portraitContext.fill();
    }
    portraitContext.globalAlpha = 1;
    if (elapsed < duration + 330) {
      portraitFrame = requestAnimationFrame(frame);
    } else {
      portraitFrame = 0;
      heroPortrait.classList.add("is-settled");
    }
  };
  portraitFrame = requestAnimationFrame(frame);
}

setPortraitMotion = (enabled) => {
  if (enabled) void startPortraitParticles();
  else clearPortraitParticles();
};
setPortraitMotion(motionEnabled);

function initializePlayground() {
  const section = document.querySelector("#playground");
  const card = section?.querySelector(".field-card");
  const canvas = section?.querySelector(".dot-field");
  const modeLabel = section?.querySelector("#field-mode-label");
  const title = section?.querySelector("#field-copy-title");
  const description = section?.querySelector("#field-copy-text");
  const distortion = section?.querySelector("#field-distortion");
  const distortionValue = section?.querySelector("#field-distortion-value");
  const buttons = [...(section?.querySelectorAll("[data-field-mode]") || [])];
  if (!section || !card || !canvas || !modeLabel || !title || !description || !distortion || !distortionValue) return () => {};

  const context = canvas.getContext("2d", { alpha: true, desynchronized: true });
  if (!context) return () => {};
  const modes = {
    structure: { label: "STRUCTURE", title: "Start with a pattern.", description: "Small rules make a system easier to understand—and easier to change." },
    signal: { label: "SIGNAL", title: "Notice what moves.", description: "A useful signal separates a real change from a little noise." },
    flow: { label: "FLOW", title: "Follow the whole path.", description: "A good interface, service, and data path should feel connected." }
  };
  const pointer = { x: 0.5, y: 0.5 };
  let mode = "structure";
  let visible = !("IntersectionObserver" in window);
  let enabled = false;
  let frame = 0;
  let lastPaint = 0;
  let width = 0;
  let height = 0;
  let ratio = 1;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width));
    const nextHeight = Math.max(1, Math.round(bounds.height));
    const nextRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    if (nextWidth === width && nextHeight === height && nextRatio === ratio) return;
    width = nextWidth;
    height = nextHeight;
    ratio = nextRatio;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(0);
  }

  function paint(phase) {
    if (!width || !height) resize();
    context.clearRect(0, 0, width, height);
    const columns = Math.max(22, Math.min(34, Math.round(width / 13)));
    const rows = Math.max(15, Math.min(24, Math.round(height / 13)));
    const spread = Number(distortion.value) / 100;
    const pointerX = pointer.x * width;
    const pointerY = pointer.y * height;
    for (let row = 0; row < rows; row += 1) {
      const baseY = 12 + row * ((height - 24) / (rows - 1));
      const ny = row / (rows - 1);
      for (let column = 0; column < columns; column += 1) {
        const baseX = 12 + column * ((width - 24) / (columns - 1));
        const nx = column / (columns - 1);
        const distance = Math.hypot(baseX - pointerX, baseY - pointerY) / Math.max(width, height);
        const ripple = Math.sin(distance * 54 - phase * 1.8) * Math.exp(-distance * 3.1) * spread;
        let x = baseX;
        let y = baseY;
        if (mode === "structure") {
          x += Math.sin(ny * 8 + phase * 0.7) * 10 * spread + (pointerX - baseX) * ripple * 0.55;
          y += (Math.sin(nx * 8 + phase) * 11 + Math.cos(ny * 11 - phase * 0.75) * 3) * spread + (pointerY - baseY) * ripple * 0.55;
        } else if (mode === "signal") {
          const direction = Math.atan2(baseY - pointerY, baseX - pointerX);
          x += Math.cos(direction) * ripple * 45 + Math.sin(ny * 5 - phase) * 2 * spread;
          y += Math.sin(direction) * ripple * 45 + Math.cos(nx * 5 + phase) * 2 * spread;
        } else {
          x += Math.sin(ny * 9 + phase * 1.2) * 12 * spread + Math.cos(nx * 4 - phase) * 3 * spread;
          y += Math.sin(nx * 6 - phase * 0.8) * 8 * spread + Math.cos(ny * 5 + phase * 0.6) * 3 * spread;
        }
        const nearPointer = Math.max(0, 1 - distance * 4.1);
        const radius = 1 + nearPointer * 0.55;
        context.globalAlpha = 0.44 + nearPointer * 0.38 + Math.abs(ripple) * 0.12;
        context.fillStyle = nearPointer > 0.58 ? "#d47a59" : "#d8d0c2";
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  function draw(now) {
    frame = 0;
    if (!enabled || !visible) return;
    if (now - lastPaint >= 32) {
      paint(now * 0.00055);
      lastPaint = now;
    }
    frame = requestAnimationFrame(draw);
  }

  function syncMotion() {
    if (enabled && visible) {
      if (!frame) frame = requestAnimationFrame(draw);
    } else {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      paint(0);
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      mode = button.dataset.fieldMode;
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      card.dataset.mode = mode;
      modeLabel.textContent = modes[mode].label;
      title.textContent = modes[mode].title;
      description.textContent = modes[mode].description;
      syncMotion();
    });
  });

  distortion.addEventListener("input", () => {
    distortionValue.value = `${distortion.value}%`;
    distortionValue.textContent = `${distortion.value}%`;
    if (!enabled || !visible) paint(0);
  });
  canvas.addEventListener("pointermove", (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    pointer.y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    if (!enabled || !visible) paint(0);
  }, { passive: true });
  canvas.addEventListener("pointerleave", () => {
    pointer.x = 0.5;
    pointer.y = 0.5;
    if (!enabled || !visible) paint(0);
  }, { passive: true });

  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); syncMotion(); }).observe(canvas);
  else window.addEventListener("resize", () => { resize(); syncMotion(); }, { passive: true });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    }, { rootMargin: "120px 0px" });
    observer.observe(section);
  }
  resize();
  return (nextEnabled) => {
    enabled = nextEnabled;
    syncMotion();
  };
}

setPlaygroundMotion = initializePlayground();
setPlaygroundMotion(motionEnabled);

if ("IntersectionObserver" in window) {
  root.classList.add("js-ready");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -25px 0px" });
  document.querySelectorAll("[data-reveal]").forEach((item) => revealObserver.observe(item));
}

let parallaxQueued = false;
function updateHeroParallax() {
  parallaxQueued = false;
  if (heroPortrait) {
    const shift = motionEnabled && window.innerWidth > 680 ? Math.min(window.scrollY * 0.075, 38) : 0;
    heroPortrait.style.setProperty("--hero-shift", `${shift}px`);
  }
  if (scrollProgress) {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    scrollProgress.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / maxScroll))})`;
  }
}
window.addEventListener("scroll", () => {
  if (parallaxQueued) return;
  parallaxQueued = true;
  window.requestAnimationFrame(updateHeroParallax);
}, { passive: true });
window.addEventListener("resize", updateHeroParallax, { passive: true });
updateHeroParallax();

const cases = {
  eval: {
    kicker: "AI QUALITY · EVALUATION",
    title: "LLM Evaluation Lab",
    summary: "A toolkit for repeatable prompt and model comparisons, with layered evaluators and statistical checks.",
    problem: "A small set of examples can make a change look better or worse by chance. I wanted a way to validate inputs, run comparable evaluations, and inspect the results in one workflow.",
    approach: "The project includes JSONL validation, a Python SDK, CLI, FastAPI service, and React UI. Evaluators cover exact match, normalized exact match, token F1, schema, latency, semantic, and LLM-as-judge checks. Paired bootstrap uses 2,000 resamples by default with 95% confidence intervals. The public browser preview uses sample data; full evaluation runs require the local API service.",
    tech: ["Python", "FastAPI", "React", "SQLite", "Paired bootstrap"],
    repo: "https://github.com/prathamforgelab/LLM-Evaluation-Lab"
  },
  payflow: {
    kicker: "PAYMENT DATA · EVENT RELIABILITY",
    title: "Payflow Reconciliation Lab",
    summary: "A local-first CSV reconciliation workbench with a companion FastAPI service.",
    problem: "Ledger and processor records can disagree. Missing rows, status differences, and duplicate or stale webhook events should be easy to find and handle predictably.",
    approach: "The browser app matches ledger and processor CSV records by payment ID, flags missing rows and amount, currency, or status differences, filters results, and exports a review CSV. Imported rows stay in browser storage. The local API adds SQLite persistence, HMAC-SHA256 verification for mock webhooks, duplicate-event handling, and stale-event protection. No payment provider is connected.",
    tech: ["Python", "FastAPI", "SQLite", "HMAC-SHA256"],
    repo: "https://github.com/prathamforgelab/payflow-reconciliation-lab"
  },
  greenmind: {
    kicker: "CLOUD OPERATIONS · PROTOTYPE",
    title: "GreenMind AI",
    summary: "An early cloud-operations prototype for telemetry, forecasts, recommendations, and scenario exploration.",
    problem: "Cloud decisions involve trade-offs across cost, performance, reliability, and carbon. The prototype brings those signals into one place and makes demo assumptions visible.",
    approach: "The prototype uses five gradient-boosted forecasting models trained on generated data, specialist agents coordinated with LangGraph, and non-destructive Digital Twin scenarios. The hosted app currently opens to sign-in; its demo mode uses synthetic telemetry. Live provider data requires configured credentials.",
    tech: ["FastAPI", "React", "LangGraph", "scikit-learn", "Docker"],
    repo: "https://github.com/prathamforgelab/GreenMind-AI"
  },
  multicloud: {
    kicker: "CLOUD ARCHITECTURE · DECISION SUPPORT",
    title: "Multi-Cloud Decision Engine",
    summary: "A rule-based architecture comparison and review-artifact generator.",
    problem: "Cloud architecture choices need to account for budget, security, region, and service availability together. The output should be explainable and safe to inspect.",
    approach: "The tool checks requirements and compares single-provider or pairwise hybrid candidates, renders a shared topology in 2D and 3D, and generates allowlisted Terraform templates for review. Price data is illustrative demo input. It does not accept cloud credentials, execute imported source code, or deploy infrastructure.",
    tech: ["Python", "FastAPI", "React", "TypeScript", "Terraform"],
    repo: "https://github.com/prathamforgelab/Multi-Cloud-Decision-Engine"
  },
  catalogue: {
    kicker: "PRODUCT DISCOVERY · WEB",
    title: "Bihari Ji Traders Catalogue",
    summary: "A responsive multi-brand product showcase with owner-managed catalogue records.",
    problem: "Product information across cookware brands and categories needs a clear, consistent place to browse without implying live inventory or online checkout.",
    approach: "The project uses Next.js, TypeScript, PostgreSQL, and Drizzle with owner-managed brand and product records. Its README documents 584 verified Hawkins product entries across seven categories. The scope is a product showcase: it has no stock or availability system, shopping cart, or checkout.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle", "Netlify"],
    repo: "https://github.com/prathamforgelab/bihari-ji-traders-catalogue"
  }
};

const dialog = document.querySelector("#case-dialog");
const closeDialog = document.querySelector(".dialog-close");
document.querySelectorAll(".case-open").forEach((button) => button.addEventListener("click", () => {
  const item = cases[button.dataset.case];
  if (!item || !dialog) return;
  document.querySelector("#case-kicker").textContent = item.kicker;
  document.querySelector("#case-title").textContent = item.title;
  document.querySelector("#case-summary").textContent = item.summary;
  document.querySelector("#case-problem").textContent = item.problem;
  document.querySelector("#case-approach").textContent = item.approach;
  document.querySelector("#case-tech").replaceChildren(...item.tech.map((tech) => {
    const chip = document.createElement("span");
    chip.textContent = tech;
    return chip;
  }));
  document.querySelector("#case-repo").href = item.repo;
  dialog.showModal();
}));
if (closeDialog && dialog) closeDialog.addEventListener("click", () => dialog.close());
document.querySelector("#year").textContent = new Date().getFullYear();

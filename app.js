const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");
const root = document.documentElement;
const motionToggle = document.querySelector("#motion-toggle");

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

const heroPortrait = document.querySelector(".hero-portrait");
let parallaxQueued = false;
function updateHeroParallax() {
  parallaxQueued = false;
  if (!heroPortrait) return;
  const shift = motionEnabled && window.innerWidth > 680 ? Math.min(window.scrollY * 0.075, 38) : 0;
  heroPortrait.style.setProperty("--hero-shift", `${shift}px`);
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
    approach: "The project includes JSONL validation, a Python SDK, CLI, FastAPI service, and React UI. Evaluators cover exact match, token F1, schema checks, latency, and related measures. Paired-bootstrap comparisons are included for regression decisions. The public preview uses clearly labeled demo runs; full backend-backed evaluation is available in the source project.",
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
    approach: "The repository describes provider connectors, five metric forecasts trained on generated data, specialist LangGraph agents, explainable recommendations, and non-destructive scenario simulations. The hosted app currently opens to sign-in. Its dashboard screenshot shows synthetic demo telemetry, live provider data needs user credentials, and the current service reports no LLM provider configured.",
    tech: ["FastAPI", "React", "LangGraph", "scikit-learn", "Docker"],
    repo: "https://github.com/prathamforgelab/GreenMind-AI"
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

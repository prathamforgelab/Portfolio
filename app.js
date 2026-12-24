const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

try {
  const savedTheme = localStorage.getItem("pratham-theme");
  if (savedTheme === "dark" || savedTheme === "light") root.dataset.theme = savedTheme;
} catch (_) {
  // Theme remains usable when browser storage is unavailable.
}

function updateThemeButton() {
  const dark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#101714" : "#f5f6f3";
}

themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  updateThemeButton();
  try { localStorage.setItem("pratham-theme", root.dataset.theme); } catch (_) { /* no-op */ }
});
updateThemeButton();

function closeMenu(restoreFocus = false) {
  const wasOpen = menuButton.getAttribute("aria-expanded") === "true";
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  if (restoreFocus && wasOpen) menuButton.focus();
}

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  if (!open) {
    closeMenu();
    return;
  }
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Close navigation");
  nav.classList.add("open");
});
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu(true);
});
document.addEventListener("click", (event) => {
  const menuOpen = menuButton.getAttribute("aria-expanded") === "true";
  if (menuOpen && !nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  try {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    root.classList.add("reveal-ready");
    revealItems.forEach((item) => observer.observe(item));
  } catch (_) {
    root.classList.remove("reveal-ready");
    revealItems.forEach((item) => item.classList.add("visible"));
  }
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const projectFilters = document.querySelectorAll(".project-filter");
const projectCards = document.querySelectorAll(".project-card[data-categories]");
const projectCount = document.querySelector(".project-count");
projectFilters.forEach((filter) => filter.addEventListener("click", () => {
  const category = filter.dataset.filter;
  let visibleCount = 0;
  projectFilters.forEach((button) => {
    const active = button === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  projectCards.forEach((card) => {
    const visible = category === "all" || card.dataset.categories.split(" ").includes(category);
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  projectCount.textContent = `${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
}));

const cases = {
  greenmind: {
    kicker: "MULTI-CLOUD · DECISION SUPPORT",
    title: "GreenMind AI",
    summary: "A multi-cloud green-operations decision-support prototype for monitoring, forecasting, recommendations, and non-destructive scenario exploration.",
    problem: "Cloud teams balance performance, cost, reliability, and carbon across providers. GreenMind AI frames these concerns together and makes each recommendation inspectable.",
    approach: "The repository describes AWS, Azure, and GCP telemetry connectors; five-metric forecasting over synthetic data; five specialist agents with explicit conflict resolution; and a non-destructive digital twin. Live telemetry depends on user-scoped credentials, estimated security and reliability posture is labeled, and live remediation is limited to confirmed AWS EC2 actions. The responsive hosted sign-in page and backend health endpoint are configured and reachable. The current backend health response reports no LLM provider configured, so provider-backed assistance is not verified.",
    tech: ["FastAPI", "React 18", "TypeScript", "scikit-learn", "LangGraph", "Docker"],
    repo: "https://github.com/prathamforgelab/GreenMind-AI"
  },
  payflow: {
    kicker: "PAYMENT DATA · EVENT RELIABILITY",
    title: "Payflow Reconciliation Lab",
    summary: "A local-first CSV reconciliation workbench with a browser interface and a companion FastAPI service.",
    problem: "Payment records can diverge across an internal ledger and a processor feed. Missing rows, status differences, and duplicate or late webhook events need to be visible and handled predictably.",
    approach: "The hosted browser workbench imports ledger and processor CSV files, matches payment IDs, flags missing records and amount, currency, or status mismatches, filters exceptions, and exports a reconciliation CSV. CSV contents stay in browser local storage. The local FastAPI service adds SQLite persistence, HMAC-SHA256 verification for mock webhooks, duplicate-event handling, and stale-event protection. No payment provider is connected.",
    tech: ["Python", "FastAPI", "SQLite", "HMAC-SHA256", "Vercel"],
    repo: "https://github.com/prathamforgelab/payflow-reconciliation-lab"
  },
  eval: {
    kicker: "LLMS · EVALUATION",
    title: "LLM Evaluation Lab",
    summary: "A reproducible toolkit for comparing prompt and model changes with a layered evaluator pipeline and statistical regression checks.",
    problem: "Small, manually inspected samples can make a model change look better or worse by chance. The lab turns evaluation into a repeatable experiment with explicit measurements.",
    approach: "The repository includes dataset validation; exact-match, token-F1, schema, latency, and other evaluators; a Python SDK, CLI, REST API, and web UI; plus paired bootstrap confidence intervals for regression decisions. The public Vercel preview is read-only, with clearly labeled sample data and browser-only JSONL validation; full evaluation runs need the local API.",
    tech: ["Python", "FastAPI", "React 19", "Vite", "SQLite", "Statistics"],
    repo: "https://github.com/prathamforgelab/LLM-Evaluation-Lab"
  },
  echopilot: {
    kicker: "VOICE UI · PC COMPANION",
    title: "EchoPilot",
    summary: "A PC companion concept for Amazon Echo Show, centered on monitoring, remote control, AI assistance, and secure access.",
    problem: "A smart display can become a more useful desk companion when it can surface a computer's state and offer direct, accessible actions.",
    approach: "The repository provides a small Python service with Flask and psutil dependencies, a browser interface intended for the Echo Show, and a local setup flow. The case study stays within the functionality documented in the repository.",
    tech: ["Python", "Flask", "psutil", "Browser UI"],
    repo: "https://github.com/Pratham-stack-coder/EchoPilot"
  },
  voice: {
    kicker: "CONVERSATIONAL AI",
    title: "Python Voice Assistant",
    summary: "A real-time voice-to-voice assistant concept built with Python and ElevenLabs Conversational AI.",
    problem: "Voice interaction can make simple assistant tasks feel more immediate and natural than a text-only exchange.",
    approach: "The documented feature set includes personalized greetings, context-aware responses, and an extensible structure for reminders, calendar integration, and custom commands. The repository lists those integrations as future improvements, so they are not presented here as completed features.",
    tech: ["Python 3.12+", "ElevenLabs Conversational AI", "python-dotenv"],
    repo: "https://github.com/Pratham-stack-coder/Python-voice-AI"
  }
};

const dialog = document.querySelector("#case-dialog");
const closeDialog = document.querySelector(".dialog-close");
document.querySelectorAll(".case-open").forEach((button) => button.addEventListener("click", () => {
  const item = cases[button.dataset.case];
  if (!item) return;
  document.querySelector("#case-kicker").textContent = item.kicker;
  document.querySelector("#case-title").textContent = item.title;
  document.querySelector("#case-summary").textContent = item.summary;
  document.querySelector("#case-problem").textContent = item.problem;
  document.querySelector("#case-approach").textContent = item.approach;
  const contributionSection = document.querySelector("#case-contribution-section");
  contributionSection.hidden = !item.contribution;
  if (item.contribution) document.querySelector("#case-contribution").textContent = item.contribution;
  document.querySelector("#case-tech").replaceChildren(...item.tech.map((tech) => {
    const chip = document.createElement("span");
    chip.textContent = tech;
    return chip;
  }));
  document.querySelector("#case-repo").href = item.repo;
  dialog.showModal();
}));
closeDialog.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

document.querySelector("#year").textContent = new Date().getFullYear();


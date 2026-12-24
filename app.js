const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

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
  if (projectCount) projectCount.textContent = `${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
}));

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
    approach: "The repository describes provider connectors, five metric forecasts trained on generated data, specialist LangGraph agents, explainable recommendations, and non-destructive scenario simulations. The hosted app currently opens to sign-in. Its demo telemetry is synthetic, live provider data needs user credentials, and the current service reports no LLM provider configured.",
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

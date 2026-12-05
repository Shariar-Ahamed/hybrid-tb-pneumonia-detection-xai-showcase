// ==========================================================================
// Pre-Defense Student Study Portal — Client-Side Interactivity
// Works 100% offline or on GitHub Pages (zero external JS dependencies)
// ==========================================================================

(function () {
  const STORAGE_THEME = "tb_xai_study_theme";
  const STORAGE_CHECKS = "tb_xai_study_checks";

  // 1. Theme Toggle (Dark / Light)
  const themeBtn = document.getElementById("themeToggle");
  function applyTheme(mode) {
    if (mode === "light") {
      document.body.classList.add("light-mode");
      if (themeBtn) themeBtn.textContent = "🌙 ডার্ক মোড";
    } else {
      document.body.classList.remove("light-mode");
      if (themeBtn) themeBtn.textContent = "☀️ লাইট মোড";
    }
  }
  applyTheme(localStorage.getItem(STORAGE_THEME) || "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.body.classList.contains("light-mode") ? "dark" : "light";
      localStorage.setItem(STORAGE_THEME, next);
      applyTheme(next);
    });
  }

  // 2. Section Tab Navigation (Desktop top tabs + Mobile bottom nav)
  const sections = document.querySelectorAll(".section");
  const allNavBtns = document.querySelectorAll("[data-target]");

  function activateSection(id) {
    sections.forEach((sec) => sec.classList.toggle("active", sec.id === id));
    allNavBtns.forEach((btn) =>
      btn.classList.toggle("active", btn.getAttribute("data-target") === id)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  allNavBtns.forEach((btn) => {
    btn.addEventListener("click", () => activateSection(btn.getAttribute("data-target")));
  });

  // 3. Persistent Study Checklist & Progress Bar
  const checkInputs = document.querySelectorAll(".study-check");
  const progressFill = document.getElementById("progressFill");
  const progressText = document.getElementById("progressText");

  function loadChecks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CHECKS) || "{}");
    } catch {
      return {};
    }
  }

  function updateProgress() {
    const total = checkInputs.length;
    let done = 0;
    const state = {};
    checkInputs.forEach((cb) => {
      state[cb.id] = cb.checked;
      const li = cb.closest("li");
      if (li) li.classList.toggle("done", cb.checked);
      if (cb.checked) done++;
    });
    localStorage.setItem(STORAGE_CHECKS, JSON.stringify(state));
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressText) progressText.textContent = `${done}/${total} সম্পন্ন (${pct}%)`;
  }

  const savedChecks = loadChecks();
  checkInputs.forEach((cb) => {
    if (savedChecks[cb.id]) cb.checked = true;
    cb.addEventListener("change", updateProgress);
  });
  updateProgress();

  // 4. Copy Buttons (Abstract, Fixes, Localhost Commands)
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetEl = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!targetEl) return;
      const text = targetEl.innerText.trim();
      navigator.clipboard.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = "✅ কপি হয়ে গেছে!";
        setTimeout(() => (btn.textContent = orig), 1800);
      });
    });
  });

  // 5. Presentation Rehearsal Stopwatch
  let timerSec = 0;
  let timerId = null;
  const timerDisplay = document.getElementById("timerDisplay");
  const btnStart = document.getElementById("timerStart");
  const btnPause = document.getElementById("timerPause");
  const btnReset = document.getElementById("timerReset");

  function renderTimer() {
    const mins = String(Math.floor(timerSec / 60)).padStart(2, "0");
    const secs = String(timerSec % 60).padStart(2, "0");
    if (timerDisplay) timerDisplay.textContent = `${mins}:${secs}`;
  }

  if (btnStart) {
    btnStart.addEventListener("click", () => {
      if (timerId) return;
      timerId = setInterval(() => {
        timerSec++;
        renderTimer();
      }, 1000);
    });
  }
  if (btnPause) {
    btnPause.addEventListener("click", () => {
      clearInterval(timerId);
      timerId = null;
    });
  }
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      clearInterval(timerId);
      timerId = null;
      timerSec = 0;
      renderTimer();
    });
  }

  // 6. Viva Q&A Accordion, Category Filter, Search & Expand/Collapse All
  const qaItems = document.querySelectorAll(".qa-item");
  const searchInput = document.getElementById("vivaSearch");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const toggleAllBtn = document.getElementById("toggleAllQA");
  let activeCategory = "all";
  let allExpanded = false;

  qaItems.forEach((item) => {
    const qBtn = item.querySelector(".qa-q");
    if (qBtn) {
      qBtn.addEventListener("click", () => item.classList.toggle("open"));
    }
  });

  function filterQA() {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    qaItems.forEach((item) => {
      const cat = item.getAttribute("data-cat");
      const text = item.innerText.toLowerCase();
      const catMatch = activeCategory === "all" || cat === activeCategory;
      const textMatch = !q || text.includes(q);
      item.style.display = catMatch && textMatch ? "block" : "none";
    });
  }

  if (searchInput) searchInput.addEventListener("input", filterQA);

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-filter");
      filterQA();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      allExpanded = !allExpanded;
      qaItems.forEach((item) => item.classList.toggle("open", allExpanded));
      toggleAllBtn.textContent = allExpanded ? "🔼 সব উত্তর লুকান (কুইজ মোড)" : "🔽 সব উত্তর দেখুন";
    });
  }
})();

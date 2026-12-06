(function () {
  "use strict";

  const STORAGE_THEME = "tb_xai_study_theme_v3";

  function toBnDigits(num) {
    const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(num).replace(/\d/g, (d) => map[Number(d)]);
  }

  // 1. Light White + Blue Default + Optional Dark Toggle
  const themeBtn = document.getElementById("themeToggle");
  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (themeBtn) themeBtn.textContent = "Light";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeBtn) themeBtn.textContent = "Dark";
    }
  }
  applyTheme(localStorage.getItem(STORAGE_THEME) || "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      localStorage.setItem(STORAGE_THEME, next);
      applyTheme(next);
    });
  }

  // 2. Auto-Populate Mobile Card Labels on .stack-table Cells
  document.querySelectorAll(".stack-table").forEach((table) => {
    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      th.textContent.trim()
    );
    table.querySelectorAll("tbody tr").forEach((tr) => {
      Array.from(tr.children).forEach((td, idx) => {
        if (headers[idx]) {
          td.setAttribute("data-label", headers[idx]);
        }
      });
    });
  });

  // 3. Active Section Highlight + Safe Horizontal-Only Nav Centering (Never Interrupts Vertical Scroll!)
  const navBar = document.querySelector(".nav-links");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((link) => {
              const isAct = link.getAttribute("href") === id;
              link.classList.toggle("active", isAct);
              if (isAct && navBar) {
                const targetLeft =
                  link.offsetLeft -
                  navBar.clientWidth / 2 +
                  link.clientWidth / 2;
                navBar.scrollLeft = Math.max(0, targetLeft);
              }
            });
          }
        });
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 4. Diagram Lightbox Zoom
  const lightbox = document.getElementById("lightbox");
  const archImg = document.getElementById("archDiagramImg");
  const zoomBtn = document.getElementById("zoomDiagramBtn");
  const closeBtn = document.getElementById("lightboxClose");

  function openLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (archImg) archImg.addEventListener("click", openLightbox);
  if (zoomBtn) zoomBtn.addEventListener("click", openLightbox);
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  // 5. Section 06: Master Viva Q&A Search + Category + Level Filter + Expand/Collapse
  const qaSearch = document.getElementById("qaSearch");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const levelBtns = Array.from(document.querySelectorAll(".level-btn"));
  const qaItems = Array.from(document.querySelectorAll(".qa-item"));
  const qaCount = document.getElementById("qaCount");
  const expandAllBtn = document.getElementById("expandAllBtn");
  const collapseAllBtn = document.getElementById("collapseAllBtn");

  let activeCat = "all";
  let activeLevel = "all";

  function filterQA() {
    const q = (qaSearch ? qaSearch.value : "").trim().toLowerCase();
    let visible = 0;

    qaItems.forEach((item) => {
      const cat = item.getAttribute("data-cat") || "";
      const lvl = item.getAttribute("data-level") || "";
      const text = item.textContent.toLowerCase();
      const matchCat = activeCat === "all" || cat === activeCat;
      const matchLvl = activeLevel === "all" || lvl === activeLevel;
      const matchText = !q || text.includes(q);
      const show = matchCat && matchLvl && matchText;
      item.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });

    if (qaCount) {
      qaCount.textContent = `${toBnDigits(visible)}টি প্রশ্ন দেখানো হচ্ছে`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.getAttribute("data-cat") || "all";
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      filterQA();
    });
  });

  levelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLevel = btn.getAttribute("data-level") || "all";
      levelBtns.forEach((b) => b.classList.toggle("active", b === btn));
      filterQA();
    });
  });

  if (qaSearch) {
    qaSearch.addEventListener("input", filterQA);
  }

  if (expandAllBtn) {
    expandAllBtn.addEventListener("click", () => {
      qaItems.forEach((item) => {
        if (!item.classList.contains("hidden")) item.setAttribute("open", "");
      });
    });
  }

  if (collapseAllBtn) {
    collapseAllBtn.addEventListener("click", () => {
      qaItems.forEach((item) => item.removeAttribute("open"));
    });
  }

  // 6. Section 07: Quick Search on 100 Rapid-Fire Short Q&As
  const shortSearch = document.getElementById("shortSearch");
  const shortCount = document.getElementById("shortCount");
  const shortRows = Array.from(
    document.querySelectorAll("#shortQaTable tbody tr")
  );

  if (shortSearch && shortRows.length) {
    shortSearch.addEventListener("input", () => {
      const q = shortSearch.value.trim().toLowerCase();
      let visible = 0;
      shortRows.forEach((row) => {
        const show = !q || row.textContent.toLowerCase().includes(q);
        row.classList.toggle("hidden", !show);
        if (show) visible += 1;
      });
      if (shortCount) {
        shortCount.textContent = `${toBnDigits(visible)}টি শর্ট প্রশ্ন`;
      }
    });
  }

  // 7. Floating Back-to-Top Button for Mobile Reading
  const backTop = document.getElementById("backToTop");
  if (backTop) {
    window.addEventListener(
      "scroll",
      () => {
        backTop.classList.toggle("show", window.scrollY > 420);
      },
      { passive: true }
    );
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();

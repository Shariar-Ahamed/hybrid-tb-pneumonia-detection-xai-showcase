(function () {
  "use strict";

  const STORAGE_THEME = "tb_xai_study_theme_v3";

  // 1. Light White Default + Optional Dark Toggle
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

  // 2. Active Section Highlight in Sticky Nav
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
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 3. Diagram Lightbox Zoom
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

  // 4. Docs Viva Q&A Search + Category Filter
  const qaSearch = document.getElementById("qaSearch");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const qaItems = Array.from(document.querySelectorAll(".qa-item"));
  const qaCount = document.getElementById("qaCount");
  let activeCat = "all";

  function toBnDigits(num) {
    const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return String(num).replace(/\d/g, (d) => map[Number(d)]);
  }

  function filterQA() {
    const q = (qaSearch ? qaSearch.value : "").trim().toLowerCase();
    let visible = 0;

    qaItems.forEach((item) => {
      const cat = item.getAttribute("data-cat") || "";
      const text = item.textContent.toLowerCase();
      const matchCat = activeCat === "all" || cat === activeCat;
      const matchText = !q || text.includes(q);
      const show = matchCat && matchText;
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

  if (qaSearch) {
    qaSearch.addEventListener("input", filterQA);
  }
})();

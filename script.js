/* ============================ EduHub Ghana ============================ */
(function () {
  "use strict";

  /* ---------- Sticky header shadow ---------- */
  const header = document.querySelector(".header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dur = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && counters.length) {
    const cio = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            animateCount(e.target);
            cio.unobserve(e.target);
          }
        }),
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Gallery filters ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const gItems = document.querySelectorAll(".g-item");
  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      gItems.forEach((item) => {
        const show = f === "all" || item.dataset.category === f;
        item.classList.toggle("g-item--hidden", !show);
        if (show) {
          item.style.animation = "none";
          requestAnimationFrame(() => (item.style.animation = ""));
        }
      });
    })
  );

  /* ---------- Lightbox ---------- */
  const lightbox = document.querySelector(".lightbox");
  if (lightbox && gItems.length) {
    const stage = lightbox.querySelector(".lightbox__stage");
    const capTitle = lightbox.querySelector(".lightbox__caption strong");
    const capSub = lightbox.querySelector(".lightbox__caption span");
    const countEl = lightbox.querySelector(".lightbox__count");
    let visible = [];
    let idx = 0;

    const syncVisible = () =>
      (visible = [...gItems].filter((i) => !i.classList.contains("g-item--hidden")));

    const img = stage.querySelector("img");
    const show = (i) => {
      idx = (i + visible.length) % visible.length;
      const item = visible[idx];
      const photo = item.querySelector("img");
      img.src = photo ? photo.src : "";
      img.alt = item.dataset.title || "";
      stage.style.background = item.dataset.bg || "var(--green-700)";
      capTitle.textContent = item.dataset.title || "";
      capSub.textContent = item.dataset.sub || "";
      if (countEl) countEl.textContent = `${idx + 1} / ${visible.length}`;
    };

    gItems.forEach((item) =>
      item.addEventListener("click", () => {
        syncVisible();
        const pos = visible.indexOf(item);
        show(pos === -1 ? 0 : pos);
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      })
    );

    lightbox.querySelector(".lightbox__close").addEventListener("click", close);
    lightbox.querySelector(".lightbox__nav--prev").addEventListener("click", () => show(idx - 1));
    lightbox.querySelector(".lightbox__nav--next").addEventListener("click", () => show(idx + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });

    function close() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }
  }
})();

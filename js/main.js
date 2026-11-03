/* =========================================================
   Portfolio – Maurin Tomaschett
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initMobileNav();
  initActiveNav();
  initFilter();
  initReveal();
  setYear();
});

/* ---------- Custom Cursor ---------- */
function initCursor() {
  const cursor = document.querySelector(".cursor");
  if (!cursor || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const dot = cursor.querySelector(".cursor__dot");
  const ring = cursor.querySelector(".cursor__ring");
  const label = cursor.querySelector(".cursor__label");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  // Ring folgt verzögert (weiche Bewegung)
  const follow = () => {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    requestAnimationFrame(follow);
  };
  follow();

  // Zustände je nach Element unter der Maus
  document.addEventListener("mouseover", (e) => {
    const project = e.target.closest(".work");
    const interactive = e.target.closest("a, button");

    cursor.classList.toggle("is-project", Boolean(project));
    cursor.classList.toggle("is-hover", Boolean(interactive) && !project);
    label.textContent = project ? "Ansehen" : "";
  });

  document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
  document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));
}

/* ---------- Mobile Menü ---------- */
function initMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.querySelectorAll(".nav__link");

  const setOpen = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schliessen" : "Menü öffnen");
  };

  toggle.addEventListener("click", () => {
    setOpen(!document.body.classList.contains("nav-open"));
  });

  links.forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

/* ---------- Aktiven Menüpunkt beim Scrollen markieren ---------- */
function initActiveNav() {
  const links = document.querySelectorAll(".nav__link");
  const sections = [...links]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) =>
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-50% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Arbeiten nach Kategorie filtern ---------- */
function initFilter() {
  const buttons = document.querySelectorAll(".filter__btn");
  const works = document.querySelectorAll(".work");
  const DURATION = 300; // ms, passend zur CSS-Transition

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      buttons.forEach((b) => b.classList.toggle("is-active", b === button));

      // 1. alle ausblenden
      works.forEach((work) => work.classList.add("is-hiding"));

      // 2. passende wieder einblenden
      setTimeout(() => {
        works.forEach((work) => {
          const match = filter === "alle" || work.dataset.category === filter;
          work.hidden = !match;
          if (match) requestAnimationFrame(() => work.classList.remove("is-hiding"));
        });
      }, DURATION);
    });
  });
}

/* ---------- Elemente beim Scrollen einblenden ---------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

/* ---------- Jahr im Footer ---------- */
function setYear() {
  document.getElementById("year").textContent = new Date().getFullYear();
}

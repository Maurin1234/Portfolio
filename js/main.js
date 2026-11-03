/* =========================================================
   Portfolio – Maurin Tomaschett
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initHeroScroll();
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

/* ---------- Hero: Name scrollt hinter das Portrait ----------
   Start:  Name gross, zweizeilig, über dem Gesicht (vor dem Bild)
   Ende:   Name oben, hinter dem Bild (Layout aus dem CSS)
   Der Name existiert zweimal: hinten (z1) und vorne (z3).
   Die vordere Kopie blendet beim Scrollen aus.               */
const HERO = {
  maxScale: 1.6,   // wie viel grösser der Name am Anfang ist (max.)
  faceY: 0.38,     // Gesichtsmitte in % der Bildhöhe
  fadeFrom: 0.3,   // ab hier blendet die vordere Kopie aus (0–1)
  fadeTo: 0.8,     // hier ist sie ganz weg
  holdEnd: 0.85,   // ab hier steht der Endzustand, bevor weitergescrollt wird
};

function initHeroScroll() {
  const hero = document.querySelector(".hero");
  const sticky = hero?.querySelector(".hero__sticky");
  const back = hero?.querySelector(".hero__name");
  const img = hero?.querySelector(".hero__image img");
  if (!hero || !sticky || !back || !img) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // vordere Kopie erzeugen
  const front = back.cloneNode(true);
  front.classList.add("hero__name--front");
  front.setAttribute("aria-hidden", "true");
  sticky.appendChild(front);

  const backWords = [...back.children];
  const frontWords = [...front.children];
  let geo = null;

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Endpositionen messen und Startpositionen berechnen
  function measure() {
    backWords.forEach((w) => (w.style.transform = "none"));

    const box = sticky.getBoundingClientRect();
    const words = backWords.map((w) => w.getBoundingClientRect());
    const imgRect = img.getBoundingClientRect();
    const gutter = parseFloat(getComputedStyle(back).paddingLeft) || 0;

    const maxWidth = Math.max(...words.map((r) => r.width));
    const scale = Math.min(HERO.maxScale, (box.width - 2 * gutter) / maxWidth);
    const totalHeight = words.reduce((sum, r) => sum + r.height * scale, 0);

    const faceY = imgRect.top - box.top + imgRect.height * HERO.faceY;
    let y = faceY - totalHeight / 2;

    geo = {
      scale,
      words: words.map((r) => {
        const h = r.height * scale;
        const startX = box.width / 2;
        const startY = y + h / 2;
        y += h;
        return {
          dx: startX - (r.left - box.left + r.width / 2),
          dy: startY - (r.top - box.top + r.height / 2),
        };
      }),
    };
  }

  function update() {
    if (!geo) return;
    const scrollable = hero.offsetHeight - sticky.offsetHeight;
    const progress = clamp(-hero.getBoundingClientRect().top / scrollable);
    const t = clamp(progress / HERO.holdEnd);
    const k = 1 - easeInOut(t); // 1 = Start, 0 = Ende

    geo.words.forEach(({ dx, dy }, i) => {
      const transform = `translate(${dx * k}px, ${dy * k}px) scale(${1 + (geo.scale - 1) * k})`;
      backWords[i].style.transform = transform;
      frontWords[i].style.transform = transform;
    });

    front.style.opacity = 1 - clamp((t - HERO.fadeFrom) / (HERO.fadeTo - HERO.fadeFrom));
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  const refresh = () => {
    measure();
    update();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", refresh);
  if (img.complete) refresh();
  else img.addEventListener("load", refresh);
  document.fonts?.ready.then(refresh);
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

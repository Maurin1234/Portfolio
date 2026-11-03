/* =========================================================
   Portfolio – Maurin Tomaschett
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initHeroDots();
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

/* ---------- Hero: rote Punkte im schwarzen Bereich ----------
   Alle 4 s erscheint ein Punkt, bleibt 2 s und verschwindet.
   Klick auf einen Punkt → farbige Wellen um den Klickpunkt.   */
const DOTS = {
  interval: 4000,   // ms zwischen zwei Punkten
  lifetime: 2000,   // ms, wie lange ein Punkt sichtbar bleibt
  margin: 40,       // px Abstand zu Rand, Name und Portrait
  rippleColors: ["#ff2b2b", "#ff7a2b", "#ff2b8a", "#ffffff"],
};

function initHeroDots() {
  const hero = document.querySelector(".hero");
  const layer = hero?.querySelector(".hero__dots");
  const img = hero?.querySelector(".hero__image img");
  const words = hero ? [...hero.querySelectorAll(".hero__name span")] : [];
  if (!hero || !layer || !img) return;

  const alpha = createAlphaSampler(img);
  let timer = null;

  // Liegt der Punkt im schwarzen Bereich?
  function isFree(x, y, box) {
    const m = DOTS.margin;

    // nicht auf dem Namen
    for (const word of words) {
      const r = word.getBoundingClientRect();
      if (x > r.left - box.left - m && x < r.right - box.left + m &&
          y > r.top - box.top - m && y < r.bottom - box.top + m) return false;
    }

    // nicht auf dem Portrait (Punkt + Umgebung prüfen)
    const ir = img.getBoundingClientRect();
    const offsets = [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]];
    return offsets.every(([ox, oy]) => {
      const px = (x + ox - (ir.left - box.left)) / ir.width;
      const py = (y + oy - (ir.top - box.top)) / ir.height;
      return alpha(px, py) < 0.1;
    });
  }

  function findSpot() {
    const box = hero.getBoundingClientRect();
    const minY = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
    for (let i = 0; i < 40; i++) {
      const x = DOTS.margin + Math.random() * (box.width - 2 * DOTS.margin);
      const y = minY + Math.random() * (box.height - minY - DOTS.margin);
      if (isFree(x, y, box)) return { x, y };
    }
    return null;
  }

  function spawnDot() {
    const spot = findSpot();
    if (!spot) return;

    const dot = document.createElement("button");
    dot.className = "dot";
    dot.type = "button";
    dot.tabIndex = -1;
    dot.style.left = `${spot.x}px`;
    dot.style.top = `${spot.y}px`;
    layer.appendChild(dot);

    const remove = () => {
      dot.classList.add("is-leaving");
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
    };
    const lifeTimer = setTimeout(remove, DOTS.lifetime);

    dot.addEventListener("click", (e) => {
      clearTimeout(lifeTimer);
      const box = hero.getBoundingClientRect();
      spawnRipples(e.clientX - box.left, e.clientY - box.top);
      dot.remove();
    });
  }

  function spawnRipples(x, y) {
    DOTS.rippleColors.forEach((color, i) => {
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.setProperty("--ripple-color", color);
      ripple.style.animationDelay = `${i * 120}ms`;
      layer.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  }

  // nur laufen lassen, wenn der Hero sichtbar ist
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    timer = null;
    if (entry.isIntersecting) {
      spawnDot();
      timer = setInterval(spawnDot, DOTS.interval);
    }
  }).observe(hero);
}

/* Liefert die Deckkraft des Portraits an einer Stelle (0–1).
   Lokal (file://) blockiert der Browser das Auslesen von Pixeln –
   dann wird eine grobe Form der Person als Ersatz verwendet. */
function createAlphaSampler(img) {
  let data = null;
  let w = 0;
  let h = 0;

  const load = () => {
    try {
      w = 200;
      h = Math.round((200 * img.naturalHeight) / img.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      data = ctx.getImageData(0, 0, w, h).data;
    } catch {
      data = null;
    }
  };
  if (img.complete) load();
  else img.addEventListener("load", load);

  return (px, py) => {
    if (px < 0 || px > 1 || py < 0 || py > 1) return 0;
    if (data) {
      const x = Math.min(w - 1, Math.floor(px * w));
      const y = Math.min(h - 1, Math.floor(py * h));
      return data[(y * w + x) * 4 + 3] / 255;
    }
    // Ersatz: Kopf + Oberkörper
    const head = px > 0.28 && px < 0.66 && py < 0.58;
    const body = px > 0.12 && px < 0.99 && py > 0.5;
    return head || body ? 1 : 0;
  };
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

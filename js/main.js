/* =========================================================
   Portfolio – Maurin Tomaschett
   ========================================================= */

/* Beim Neuladen immer oben starten (Browser merkt sich sonst die Position) */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

document.addEventListener("DOMContentLoaded", () => {
  initStartAtTop();
  initCursor();
  initHeroDots();
  initNameHover();
  initMobileNav();
  initActiveNav();
  initFilter();
  initSurprise();
  initSeries();
  initPageTransition();
  initStoryboard();
  initFan();
  initReels();
  initReveal();
  setYear();
});

/* ---------- Immer oben starten ----------
   Menü-Links scrollen weich, ohne #anker in die URL zu schreiben –
   sonst springt der Browser beim Neuladen wieder dorthin.          */
function initStartAtTop() {
  // Nur beim Neuladen nach oben – Links von Unterseiten (z.B. index.html#arbeiten)
  // sollen weiterhin zum richtigen Abschnitt springen.
  const nav = performance.getEntriesByType("navigation")[0];
  if (nav?.type === "reload") {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    });
  });
}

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
    // data-cursor="Text" → grosser Kreis mit diesem Text (z.B. Storyboard)
    const custom = e.target.closest("[data-cursor]");
    const project = e.target.closest(".work");
    const big = custom || project;
    const interactive = e.target.closest("a, button");

    cursor.classList.toggle("is-project", Boolean(big));
    cursor.classList.toggle("is-hover", Boolean(interactive) && !big);
    label.textContent = custom ? custom.dataset.cursor : project ? "Ansehen" : "";
  });

  document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
  document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));

  // Über eingebetteten Videos (iframes) bekommt die Seite keine Mausbewegungen mehr –
  // eigenen Cursor ausblenden, dort gilt der normale Cursor. Sobald sich die Maus
  // wieder auf der Seite bewegt, erscheint er wieder.
  document.addEventListener("mouseover", (e) => {
    if (e.target.tagName === "IFRAME") cursor.classList.add("is-hidden");
  });
  window.addEventListener("mousemove", () => cursor.classList.remove("is-hidden"));
}

/* ---------- Hero: rote Punkte im schwarzen Bereich ----------
   Alle 4 s erscheint ein Punkt, bleibt 2 s und verschwindet.
   Klick auf einen Punkt → farbige Wellen um den Klickpunkt.   */
const DOTS = {
  interval: 4000,   // ms zwischen zwei Punkten
  lifetime: 2000,   // ms, wie lange ein Punkt sichtbar bleibt
  margin: 40,       // px Abstand zu Rand, Name und Portrait
  rippleCount: 4,   // Anzahl Wellen pro Klick
  rippleDelay: 220, // ms zwischen den Wellen
  rippleSpeed: 900, // px pro Sekunde, mit der sich eine Welle ausbreitet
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

    // Wellen starten exakt im Zentrum des Punkts
    dot.addEventListener("click", () => {
      clearTimeout(lifeTimer);
      spawnRipples(spot.x, spot.y);
      remove(); // Punkt schrumpft wie ein Tropfen, der eintaucht
    });
  }

  // Klecksförmige Wellen, die bis über den Bildschirmrand hinauslaufen
  function spawnRipples(x, y) {
    const box = hero.getBoundingClientRect();
    // weiteste Ecke + Reserve, damit der Klecks ganz aus dem Bild läuft
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)) * 1.15;
    const size = reach * 2;
    const duration = (reach / DOTS.rippleSpeed) * 1000;

    // EINE Klecksform pro Klick, für alle Wellen gleich →
    // konzentrische Ringe um den Punkt, wie bei einem Regentropfen
    const rotate = Math.random() * 360;
    const shapes = [randomBlob(), randomBlob(), randomBlob(), randomBlob()];

    for (let i = 0; i < DOTS.rippleCount; i++) {
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      layer.appendChild(ripple);

      // Position + Grösse gemeinsam animieren → Mitte bleibt immer auf (x, y)
      const box = (s) => ({
        left: `${x - s / 2}px`,
        top: `${y - s / 2}px`,
        width: `${s}px`,
        height: `${s}px`,
      });

      const animation = ripple.animate(
        [
          { ...box(0), borderRadius: shapes[0], transform: `rotate(${rotate}deg)` },
          { borderRadius: shapes[1], offset: 0.35 },
          { borderRadius: shapes[2], offset: 0.7 },
          { ...box(size), borderRadius: shapes[3], transform: `rotate(${rotate + 30}deg)` },
        ],
        { duration, delay: i * DOTS.rippleDelay, easing: "cubic-bezier(0.25, 0.5, 0.5, 1)", fill: "backwards" }
      );
      animation.onfinish = () => ripple.remove();
    }
  }

  // Zufällige, unregelmässige Klecksform per border-radius
  function randomBlob() {
    const r = () => `${30 + Math.round(Math.random() * 40)}%`;
    return `${r()} ${r()} ${r()} ${r()} / ${r()} ${r()} ${r()} ${r()}`;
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

/* ---------- Hero: Name bei Hover in den Vordergrund ----------
   Eine Kopie des Namens liegt vor dem Portrait und wird ab der
   Cursor-Position kreisförmig auf- bzw. wieder zugedeckt.      */
function initNameHover() {
  const hero = document.querySelector(".hero");
  const back = hero?.querySelector(".hero__name");
  if (!hero || !back) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const front = back.cloneNode(true);
  front.classList.add("hero__name--front");
  front.setAttribute("aria-hidden", "true");
  back.after(front);

  const words = [...back.children];
  let active = false;

  hero.addEventListener("mousemove", (e) => {
    const over = words.some((word) => {
      const r = word.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right &&
             e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (over === active) return;
    active = over;
    hero.classList.toggle("name-focus", active);
  });

  hero.addEventListener("mouseleave", () => {
    active = false;
    hero.classList.remove("name-focus");
  });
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
  // nur Anker auf derselben Seite (auf Unterseiten zeigen die Links auf ../index.html#…)
  const sections = [...links]
    .map((link) => link.getAttribute("href"))
    .filter((href) => href.startsWith("#"))
    .map((href) => document.querySelector(href))
    .filter(Boolean);
  if (!sections.length) return;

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
          // data-category kann mehrere Kategorien enthalten, z.B. "fotografie videos"
          const match = filter === "alle" || work.dataset.category.split(" ").includes(filter);
          work.hidden = !match;
          if (match) requestAnimationFrame(() => work.classList.remove("is-hiding"));
        });
      }, DURATION);
    });
  });
}

/* ---------- Bildserie: RAW per Tippen (Touch-Geräte ohne Hover) ---------- */
function initSeries() {
  if (window.matchMedia("(hover: hover)").matches) return; // Maus: CSS-Hover reicht
  document.querySelectorAll(".series__item").forEach((item) => {
    item.addEventListener("click", () => item.classList.toggle("is-raw"));
  });
}

/* ---------- Storyboard: Szenen durchklicken ----------
   Klick aufs Bild / Pfeile / Pfeiltasten / Wischen / Thumbnails. */
function initStoryboard() {
  const root = document.querySelector(".storyboard");
  if (!root) return;

  const slides = [...root.querySelectorAll(".storyboard__slide")];
  const thumbs = [...root.querySelectorAll(".storyboard__thumb")];
  const prev = root.querySelector(".storyboard__nav--prev");
  const next = root.querySelector(".storyboard__nav--next");
  const current = root.querySelector(".storyboard__current");
  const progress = root.querySelector(".storyboard__progress");
  const stage = root.querySelector(".storyboard__slides");
  const pad = (n) => String(n).padStart(2, "0");
  let index = 0;

  root.querySelector(".storyboard__total").textContent = pad(slides.length);

  function go(to) {
    if (to < 0 || to >= slides.length || to === index) return;
    const dir = to > index ? 1 : -1;
    const from = slides[index];
    const target = slides[to];

    // Startposition der neuen Szene auf die richtige Seite setzen (ohne Animation)
    target.style.transition = "none";
    target.style.setProperty("--dir", dir);
    target.getBoundingClientRect(); // Reflow erzwingen
    target.style.transition = "";

    from.style.setProperty("--dir", dir);
    from.classList.remove("is-active");
    from.classList.add("is-leaving");
    setTimeout(() => from.classList.remove("is-leaving"), 900);

    target.classList.add("is-active");
    index = to;
    update();
  }

  function update() {
    current.textContent = pad(index + 1);
    progress.style.setProperty("--progress", (index + 1) / slides.length);
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    thumbs.forEach((t, i) => t.classList.toggle("is-active", i === index));
    thumbs[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    stage.dataset.cursor = index === slides.length - 1 ? "Zurück" : "Weiter";
  }

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  thumbs.forEach((t, i) => t.addEventListener("click", () => go(i)));

  // Klick aufs Bild: weiter (am Ende zurück zum Anfang)
  let swiped = false;
  stage.addEventListener("click", () => {
    if (swiped) return (swiped = false); // Klick nach einem Wisch ignorieren
    go(index === slides.length - 1 ? 0 : index + 1);
  });

  // Pfeiltasten, solange der Viewer sichtbar ist
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 }).observe(root);
  document.addEventListener("keydown", (e) => {
    if (!visible) return;
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });

  // Wischen auf Touch-Geräten
  let startX = null;
  stage.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      swiped = true;
      go(index + (dx < 0 ? 1 : -1));
      setTimeout(() => (swiped = false), 400);
    }
    startX = null;
  });

  update();
}

/* ---------- Instagram-Reels: Kachel → Popup ----------
   Das Instagram-Fenster wird erst beim Klick geladen (schneller, keine Cookies vorher). */
function initReels() {
  const modal = document.querySelector(".reel-modal");
  if (!modal) return;
  const frame = modal.querySelector(".reel-modal__frame");
  const link = modal.querySelector(".reel-modal__link");
  let lastFocus = null;

  function open(id, trigger) {
    lastFocus = trigger;
    frame.innerHTML = `<iframe src="https://www.instagram.com/reel/${id}/embed/" title="Instagram-Reel"
      allowtransparency="true" allowfullscreen scrolling="no"></iframe>`;
    link.href = `https://www.instagram.com/reel/${id}/`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".reel-modal__close").focus();
  }

  function close() {
    modal.hidden = true;
    frame.innerHTML = ""; // stoppt das Video
    document.body.style.overflow = "";
    lastFocus?.focus();
  }

  document.querySelectorAll(".reel[data-reel]").forEach((reel) => {
    reel.addEventListener("click", () => open(reel.dataset.reel, reel));
  });
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });
}

/* ---------- Überraschung: zufälliges Projekt + Feuerwerk beim Hover ---------- */
function initSurprise() {
  const button = document.querySelector(".surprise");
  if (!button) return;
  const sparks = button.querySelector(".surprise__sparks");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;

  // Eine Explosion: Funken fliegen von einem Punkt am Button-Rand nach aussen
  function burst() {
    const w = button.offsetWidth;
    const h = button.offsetHeight;
    const side = Math.random();
    const x = side < 0.5 ? Math.random() * w : (side < 0.75 ? -6 : w + 6);
    const y = side < 0.5 ? (Math.random() < 0.5 ? -8 : h + 8) : Math.random() * h;
    const count = 10 + Math.floor(Math.random() * 6);

    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "spark";
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      sparks.appendChild(spark);

      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = 18 + Math.random() * 22;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      spark.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.8)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${dx * 1.15}px, ${dy * 1.15 + 8}px) scale(0)`, opacity: 0 }, // fällt leicht
        ],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }
      ).onfinish = () => spark.remove();
    }
  }

  if (!reduced) {
    button.addEventListener("mouseenter", () => {
      burst();
      timer = setInterval(burst, 380);
    });
    button.addEventListener("mouseleave", () => clearInterval(timer));
  }

  // Klick: zufälliges Projekt öffnen (mit Farbübergang, falls das Projekt einen hat)
  button.addEventListener("click", (e) => {
    const works = [...document.querySelectorAll("a.work[href]")];
    if (!works.length) return;
    const pick = works[Math.floor(Math.random() * works.length)];
    clearInterval(timer);
    for (let i = 0; i < 3; i++) setTimeout(burst, i * 90);

    setTimeout(() => {
      pick.dispatchEvent(new MouseEvent("click", {
        bubbles: true, cancelable: true, button: 0,
        clientX: e.clientX, clientY: e.clientY,
      }));
    }, 350);
  });
}

/* ---------- Plakat-Fächer: mittleres Plakat ganz sichtbar ----------
   Klick auf ein seitliches Plakat dreht den Fächer, bis es in der Mitte liegt.
   Funktioniert mit beliebig vielen Plakaten (je eins links/rechts sichtbar). */
function initFan() {
  const items = [...document.querySelectorAll(".fan__item")];
  if (!items.length) return;
  const n = items.length;
  let center = Math.floor(n / 2); // Start: mittleres Plakat (Trudi)

  function layout() {
    items.forEach((item, i) => {
      const offset = (i - center + n) % n; // 0 = Mitte, 1 = rechts, n-1 = links
      const pos = offset === 0 ? "center" : offset === 1 ? "right" : offset === n - 1 ? "left" : "hidden";
      item.dataset.pos = pos;
      item.setAttribute("aria-current", pos === "center" ? "true" : "false");
      item.tabIndex = pos === "center" ? -1 : 0;
    });
  }

  items.forEach((item, i) => {
    item.addEventListener("click", () => {
      if (i === center) return;
      center = i;
      layout();
    });
  });

  // Pfeiltasten, solange der Fächer sichtbar ist
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 })
    .observe(document.querySelector(".fan"));
  document.addEventListener("keydown", (e) => {
    if (!visible) return;
    if (e.key === "ArrowRight") { center = (center + 1) % n; layout(); }
    if (e.key === "ArrowLeft")  { center = (center - 1 + n) % n; layout(); }
  });

  layout();
}

/* ---------- Farbübergang beim Öffnen eines Projekts ----------
   Links mit data-transition-color: die Farbe breitet sich ab dem
   Klickpunkt über die ganze Seite aus, danach öffnet das Projekt. */
function initPageTransition() {
  const links = document.querySelectorAll("a[data-transition-color]");
  if (!links.length) return;

  const overlay = document.createElement("div");
  overlay.className = "page-transition";
  document.body.appendChild(overlay);

  const DURATION = 700; // ms, passend zur CSS-Transition
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      // Neuer Tab (Cmd/Ctrl-Klick) → normal öffnen
      if (reduced || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();

      overlay.style.background = link.dataset.transitionColor;
      overlay.style.setProperty("--x", `${e.clientX}px`);
      overlay.style.setProperty("--y", `${e.clientY}px`);
      requestAnimationFrame(() => overlay.classList.add("is-active"));

      setTimeout(() => (window.location.href = link.href), DURATION);
    });
  });

  // Zurück-Button: Seite kommt aus dem Cache → Overlay wieder entfernen
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) overlay.classList.remove("is-active");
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

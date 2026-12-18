document.documentElement.classList.add("js"); // marks that the script loaded
// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
links.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

// Scroll reveal
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 90}ms`;
    io.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// Highlight current section in nav
const navAnchors = [...document.querySelectorAll(".nav-links a")];
const sections = navAnchors
  .filter((a) => a.getAttribute("href").startsWith("#"))
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navAnchors.forEach((a) =>
          a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
        );
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => spy.observe(s));
}

// Easter egg: click the ladybug and it crawls around the edge of the photo, then returns home
const bug = document.querySelector(".ladybug");
if (bug) {
  let crawling = false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Points along the photo's outline. Must match the .portrait border-radius in style.css:
  // 62% 38% 55% 45% / 50% 58% 42% 50%  (horizontal radii / vertical radii: TL TR BR BL)
  const outline = (w, h) => {
    const tl = [0.62 * w, 0.50 * h], tr = [0.38 * w, 0.58 * h];
    const br = [0.55 * w, 0.42 * h], bl = [0.45 * w, 0.50 * h];
    const pts = [];
    const arc = (cx, cy, rx, ry, a0, a1) => {
      for (let i = 0; i <= 60; i++) {
        const a = ((a0 + ((a1 - a0) * i) / 60) * Math.PI) / 180;
        pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
    };
    arc(tl[0], tl[1], tl[0], tl[1], 180, 270);             // top-left corner
    arc(w - tr[0], tr[1], tr[0], tr[1], 270, 360);         // top-right corner
    arc(w - br[0], h - br[1], br[0], br[1], 0, 90);        // bottom-right corner
    arc(bl[0], h - bl[1], bl[0], bl[1], 90, 180);          // bottom-left corner
    return pts;
  };

  // Resample a path so the points are evenly spaced (constant walking speed)
  const resample = (pts, n) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    }
    const total = cum[cum.length - 1];
    const out = [];
    let j = 1;
    for (let i = 0; i < n; i++) {
      const d = (total * i) / n;
      while (j < cum.length - 1 && cum[j] < d) j++;
      const t = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
      out.push([
        pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t,
        pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t,
      ]);
    }
    return out;
  };

  const crawl = () => {
    if (crawling || !bug.animate) return;
    crawling = true;
    let keyframes, duration;

    if (reduced) {
      // gentle wiggle only, for people who prefer less motion
      duration = 600;
      keyframes = [
        { transform: "rotate(0deg)" }, { transform: "rotate(-14deg)" },
        { transform: "rotate(12deg)" }, { transform: "rotate(0deg)" },
      ];
    } else {
      duration = 8000;
      const portrait = bug.parentElement.querySelector(".portrait");
      const pr = portrait.getBoundingClientRect();
      const br = bug.getBoundingClientRect();
      const rest = [br.left + br.width / 2 - pr.left, br.top + br.height / 2 - pr.top];

      const N = 100;
      const pts = resample(outline(pr.width, pr.height), N);

      // start the loop at the outline point closest to where the bug is sitting
      let k = 0, best = Infinity;
      pts.forEach((p, i) => {
        const d = Math.hypot(p[0] - rest[0], p[1] - rest[1]);
        if (d < best) { best = d; k = i; }
      });

      keyframes = [{ transform: "translate(0px, 0px) rotate(0deg)" }];
      let prev = 0;
      for (let s = 0; s <= N; s++) {
        const a = pts[(k + s) % N];
        const b = pts[(k + s + 1) % N];
        let ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90; // head points along the path
        while (ang - prev > 180) ang -= 360;
        while (ang - prev < -180) ang += 360;
        prev = ang;
        const waddle = s % 2 ? 5 : -5;
        keyframes.push({
          transform: `translate(${a[0] - rest[0]}px, ${a[1] - rest[1]}px) rotate(${ang + waddle}deg)`,
        });
      }
      keyframes.push({ transform: `translate(0px, 0px) rotate(${Math.round(prev / 360) * 360}deg)` });
    }

    const anim = bug.animate(keyframes, { duration, easing: "linear" });
    anim.onfinish = anim.oncancel = () => { crawling = false; };
  };

  bug.addEventListener("click", crawl);
  bug.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); crawl(); }
  });
}

// Photo placeholders: if a gallery image file is missing, show a dashed box naming the file to add
document.querySelectorAll(".gallery img").forEach((img) => {
  const swap = () => {
    const ph = document.createElement("div");
    ph.className = "ph";
    ph.textContent = "Add photo: " + img.getAttribute("src");
    img.replaceWith(ph);
  };
  img.addEventListener("error", swap);
  if (img.complete && img.naturalWidth === 0) swap();
});

// Carousel with arrows, dots and arrow keys
document.querySelectorAll(".carousel").forEach((car) => {
  const track = car.querySelector(".car-track");
  const prev = car.querySelector(".prev");
  const next = car.querySelector(".next");
  const dotsWrap = car.parentElement.querySelector(".car-dots");
  const slides = [...track.children];
  let dots = [];

  const step = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return slides[0].getBoundingClientRect().width + gap;
  };
  const visible = () => Math.max(1, Math.round(track.clientWidth / step()));
  const positions = () => Math.max(1, slides.length - visible() + 1);
  const current = () => Math.min(positions() - 1, Math.round(track.scrollLeft / step()));
  const goTo = (i) => track.scrollTo({ left: i * step(), behavior: "smooth" });

  const buildDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    dots = Array.from({ length: positions() }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Go to position ${i + 1}`);
      b.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(b);
      return b;
    });
  };
  const update = () => {
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    const c = current();
    dots.forEach((d, i) => d.classList.toggle("active", i === c));
  };

  prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); }
  });
  window.addEventListener("resize", () => { buildDots(); update(); });
  buildDots();
  update();
});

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

// Easter egg: click the ladybug and it scurries off
const bug = document.querySelector(".ladybug");
if (bug) {
  bug.addEventListener("click", () => {
    bug.style.transition = "transform 1.4s ease-in, opacity 1.4s";
    bug.style.transform = "translate(160px, -80px) rotate(70deg) scale(.6)";
    bug.style.opacity = "0";
    setTimeout(() => {
      bug.style.transition = "none";
      bug.style.transform = "";
      requestAnimationFrame(() => {
        bug.style.transition = "opacity 1s";
        bug.style.opacity = "1";
      });
    }, 2600);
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

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  // Scroll progress bar + topbar state
  const progress = document.getElementById("scroll-progress");
  const topbar = document.getElementById("topbar");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Scroll-spy for navigation
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = navLinks.map((l) => document.getElementById(l.dataset.nav)).filter(Boolean);

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            if (link.dataset.nav === entry.target.id) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll("[data-reveal]");
  const markTiltReady = (el) => {
    if (el.hasAttribute("data-tilt")) el.classList.add("tilt-ready");
  };

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");
          // Enable tilt only after the reveal finishes so its transition doesn't cut the stagger short
          const delay = parseInt(getComputedStyle(el).getPropertyValue("--reveal-delay"), 10) || 0;
          setTimeout(() => markTiltReady(el), 850 + delay);
          obs.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Tilt + cursor glow on cards
  if (finePointer && !reduceMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.setProperty("--ry", `${(px - 0.5) * 6}deg`);
        card.style.setProperty("--rx", `${(0.5 - py) * 6}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // Typing effect cycling roles
  const typedEl = document.getElementById("typed");
  const roles = ["software engineer", "AI engineer", "cloud engineer", "computer vision researcher"];

  if (typedEl && !reduceMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;

    const tick = () => {
      const word = roles[roleIndex];
      if (deleting) {
        charIndex -= 1;
        typedEl.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          return setTimeout(tick, 350);
        }
        return setTimeout(tick, 40);
      }
      const next = roles[roleIndex];
      charIndex += 1;
      typedEl.textContent = next.slice(0, charIndex);
      if (charIndex === next.length) {
        deleting = true;
        return setTimeout(tick, 1800);
      }
      return setTimeout(tick, 75);
    };
    setTimeout(tick, 2200);
  }

  // Neural-network particle canvas in the hero
  const canvas = document.getElementById("hero-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const hero = canvas.parentElement;
    const mouse = { x: -9999, y: -9999 };
    let nodes = [];
    let width = 0;
    let height = 0;
    let running = true;
    let frame = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (width * height) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };

    const LINK = 130;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(99, 140, 255, ${(1 - d / LINK) * 0.28})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - md / 180) * 0.6})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = md < 180 ? "rgba(125, 211, 252, 0.95)" : "rgba(167, 139, 250, 0.7)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      draw();
      frame = running ? requestAnimationFrame(loop) : null;
    };

    resize();

    if (reduceMotion) {
      draw();
    } else {
      loop();

      // Pause the animation when the hero is off-screen or the tab is hidden
      const setRunning = (value) => {
        running = value;
        if (running && !frame) loop();
      };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting && !document.hidden)).observe(hero);
      }
      document.addEventListener("visibilitychange", () => setRunning(!document.hidden));

      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      });
      hero.addEventListener("pointerleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (reduceMotion) draw();
      }, 150);
    });
  }

  // Copy email button
  const copyBtn = document.getElementById("copy-email");
  const copyStatus = document.getElementById("copy-status");
  if (copyBtn && copyStatus) {
    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = `Copied ${email}`;
      } catch {
        copyStatus.textContent = email;
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyStatus.textContent = "";
      }, 3000);
    });
  }
})();

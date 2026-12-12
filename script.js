(() => {
  // Topbar elevation + scroll-spy boundary state
  const topbar = document.getElementById("topbar");
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));
  const sections = navLinks.map((link) => document.getElementById(link.dataset.nav)).filter(Boolean);

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      if (id && link.dataset.nav === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const updateScroll = () => {
    if (topbar) topbar.classList.toggle("scrolled", window.scrollY > 10);
    if (window.scrollY < 100) {
      setActiveNav(null);
    } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      setActiveNav("contact");
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Theme toggle (light / dark + OS preference sync)
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle?.querySelector(".theme-toggle-label");
  const colorSchemeMedia = window.matchMedia("(prefers-color-scheme: dark)");

  const applyTheme = (theme, persist) => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch {}
    }
  };

  const initialTheme = document.documentElement.dataset.theme === "dark" ||
    (!document.documentElement.dataset.theme && colorSchemeMedia.matches)
    ? "dark"
    : "light";
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme, true);
    });
  }

  colorSchemeMedia.addEventListener("change", (e) => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return;
    } catch {}
    applyTheme(e.matches ? "dark" : "light", false);
  });

  // Scroll-spy for navigation
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 100) return;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach((section) => spy.observe(section));
  }

  // Interactive specimen detection overlay toggle
  const visionToggle = document.getElementById("vision-toggle");
  const detectionLayer = document.getElementById("detection-layer");
  if (visionToggle && detectionLayer) {
    visionToggle.addEventListener("click", () => {
      const hidden = detectionLayer.classList.toggle("is-hidden");
      visionToggle.classList.toggle("is-active", !hidden);
      visionToggle.textContent = hidden ? "Show detection overlay" : "Hide detection overlay";
    });
  }

  // Tech stack popup modal (project links stay single-sourced in index.html)
  const techStacks = {
    potato: {
      title: "Potato Leaf Disease Detection AI",
      year: "2026 — ICISS 2026 Research Paper",
      desc: "Every language, library, and service used across the AI model and web interface.",
      groups: [
        { label: "Languages", items: ["Python", "HTML5", "CSS3", "JavaScript"] },
        { label: "Frontend & UI", items: ["Tailwind CSS (CDN)", "Font Awesome 6"] },
        { label: "AI & Cloud", items: ["Deep Learning (Computer Vision)", "Hugging Face Spaces API", "GitHub Pages"] }
      ]
    },
    powerbank: {
      title: "WebPowerBank",
      year: "2026 — CRUD & Docker Web App",
      desc: "Every language, backend package, database, and container tool in the powerbank loan app.",
      groups: [
        { label: "Languages", items: ["Python 3.11", "HTML5", "CSS3", "SQL", "Dockerfile", "YAML"] },
        { label: "Backend & Libraries", items: ["Flask 3.0.3", "Flask-SQLAlchemy 3.1.1", "Flask-Login 0.6.3", "Werkzeug 3.0.3", "psycopg2-binary 2.9.9"] },
        { label: "Database & Infrastructure", items: ["PostgreSQL 15 (Alpine)", "Docker (Multi-stage build)", "Docker Compose", "Bridge Network & Volumes"] }
      ]
    },
    coffee: {
      title: "Custom Coffee Roasting & E-Commerce Platform",
      year: "2026 — Version 2",
      desc: "Every language, backend runtime, and platform tool used in the coffee batch inspection and storefront app.",
      groups: [
        { label: "Languages", items: ["PHP", "JavaScript", "CSS3", "HTML5", "SQL", "JSON"] },
        { label: "Architecture & Runtime", items: ["MVC PHP (api, controllers, templates)", "Vercel PHP Runtime (vercel-php@0.8.0)", "Custom DB Config (config/db.php)"] },
        { label: "Database & Cloud", items: ["Relational Database (PostgreSQL / SQL)", "Vercel Serverless Deployment", "Docker"] }
      ]
    }
  };

  const modal = document.getElementById("tech-modal");
  const modalShell = document.getElementById("modal-shell");
  const modalTitle = document.getElementById("modal-title");
  const modalYear = document.getElementById("modal-year");
  const modalDesc = document.getElementById("modal-desc");
  const modalGroups = document.getElementById("modal-groups");
  const modalLinks = document.getElementById("modal-links");
  const modalClose = document.getElementById("modal-close");

  const openTechModal = (key, trigger) => {
    const data = techStacks[key];
    if (!modal || !data) return;

    modalTitle.textContent = data.title;
    modalYear.textContent = data.year;
    modalDesc.textContent = data.desc;

    modalGroups.replaceChildren();
    data.groups.forEach((group) => {
      const section = document.createElement("div");
      const heading = document.createElement("h3");
      heading.className = "modal-group-title";
      heading.textContent = group.label;
      const ul = document.createElement("ul");
      ul.className = "modal-pills";
      group.items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        ul.appendChild(li);
      });
      section.append(heading, ul);
      modalGroups.appendChild(section);
    });

    modalLinks.replaceChildren();
    const cardLinks = trigger?.closest("[data-project-card]")?.querySelectorAll(".project-links a") || [];
    cardLinks.forEach((link) => {
      const a = document.createElement("a");
      a.href = link.href;
      a.target = "_blank";
      a.rel = "noreferrer";
      if (link.hasAttribute("aria-label")) a.setAttribute("aria-label", link.getAttribute("aria-label"));
      a.textContent = link.textContent;
      modalLinks.appendChild(a);
    });

    if (modalShell) modalShell.scrollTop = 0;
    modal.showModal();
  };

  document.querySelectorAll("[data-tech-modal]").forEach((btn) => {
    btn.addEventListener("click", () => openTechModal(btn.dataset.techModal, btn));
  });

  if (modal && modalClose) {
    modalClose.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.close();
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

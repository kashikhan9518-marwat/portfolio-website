const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine) and (min-width: 900px)",
);
const revealItems = document.querySelectorAll(".reveal");

document.documentElement.classList.add("js");

const siteHeader = document.querySelector(".site-header");
let previousScrollY = window.scrollY;
let scrollTicking = false;

const updateHeaderVisibility = () => {
  const currentScrollY = window.scrollY;
  const menuOpen = document.body.classList.contains("mobile-menu-open");

  if (siteHeader && !menuOpen) {
    if (currentScrollY < 24 || currentScrollY < previousScrollY) {
      siteHeader.classList.remove("is-hidden");
    } else if (currentScrollY > previousScrollY + 4) {
      siteHeader.classList.add("is-hidden");
    }
  }

  previousScrollY = currentScrollY;
  scrollTicking = false;
};

window.addEventListener(
  "scroll",
  () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateHeaderVisibility);
  },
  { passive: true },
);

const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector("#mobile-menu");
const mobileViewport = window.matchMedia("(max-width: 640px)");

const setMobileMenuOpen = (open) => {
  if (!menuToggle || !mobileMenu || !mobileViewport.matches) return;
  mobileMenu.hidden = !open;
  mobileMenu.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  siteHeader?.classList.toggle("is-menu-open", open);
  document.body.classList.toggle("mobile-menu-open", open);
  if (!open) menuToggle.focus();
};

menuToggle?.addEventListener("click", () => {
  setMobileMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle?.getAttribute("aria-expanded") === "true"
  ) {
    setMobileMenuOpen(false);
  }
});

mobileViewport.addEventListener("change", (event) => {
  if (!event.matches && menuToggle?.getAttribute("aria-expanded") === "true") {
    mobileMenu.hidden = true;
    mobileMenu.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    siteHeader?.classList.remove("is-menu-open");
    document.body.classList.remove("mobile-menu-open");
  }
});

document.querySelectorAll("img[data-fallback]").forEach((image) => {
  image.addEventListener("error", () => {
    const fallback = image.dataset.fallback;
    if (fallback && !image.src.endsWith(fallback)) image.src = fallback;
  });
});

if (!reduceMotion.matches && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const cursor = document.querySelector(".custom-cursor");
if (cursor && finePointer.matches && !reduceMotion.matches) {
  document.body.classList.add("has-custom-cursor");

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    },
    { passive: true },
  );

  document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("pointerenter", () =>
      cursor.classList.add("is-hovering"),
    );
    element.addEventListener("pointerleave", () =>
      cursor.classList.remove("is-hovering"),
    );
  });
}

const projectPreview = document.querySelector(".project-preview");
const previewImage = projectPreview?.querySelector("img");
const projectRows = document.querySelectorAll(".project-row[data-project]");
const projectImages = {
  restaurant: {
    source: "assets/project-restaurant.jpg",
    fallback: "assets/project-restaurant.svg",
  },
  dashboard: {
    source: "assets/project-dashboard.jpg",
    fallback: "assets/project-dashboard.svg",
  },
  landing: {
    source: "assets/project-landing.jpg",
    fallback: "assets/project-landing.svg",
  },
  blog: {
    source: "assets/project-blog.jpg",
    fallback: "assets/project-blog.svg",
  },
};

if (projectPreview && previewImage) {
  const previewWidth = 320;
  const previewHeight = 220;
  let activePreviewRow = null;
  let previewFrame = 0;
  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let currentRotation = 0;
  let targetRotation = 0;

  const setProjectPreviewImage = (row) => {
    const image = projectImages[row.dataset.project];
    if (!image) return;
    previewImage.onerror = () => {
      previewImage.onerror = null;
      previewImage.src = image.fallback;
    };
    previewImage.src = image.source;
  };

  const movePreview = () => {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    currentRotation += (targetRotation - currentRotation) * 0.14;
    projectPreview.style.setProperty("--preview-x", `${currentX}px`);
    projectPreview.style.setProperty("--preview-y", `${currentY}px`);
    projectPreview.style.setProperty(
      "--preview-rotation",
      `${currentRotation}deg`,
    );

    if (
      Math.abs(targetX - currentX) > 0.1 ||
      Math.abs(targetY - currentY) > 0.1 ||
      Math.abs(targetRotation - currentRotation) > 0.05
    ) {
      previewFrame = window.requestAnimationFrame(movePreview);
    } else {
      previewFrame = 0;
    }
  };

  const startPreviewMotion = () => {
    if (!previewFrame) previewFrame = window.requestAnimationFrame(movePreview);
  };

  if (finePointer.matches && !reduceMotion.matches) {
    projectRows.forEach((row) => {
      row.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        activePreviewRow = row;
        setProjectPreviewImage(row);
        const margin = 20;
        targetX = Math.max(
          margin,
          Math.min(
            event.clientX + 28,
            window.innerWidth - previewWidth - margin,
          ),
        );
        targetY = Math.max(
          margin,
          Math.min(
            event.clientY + 24,
            window.innerHeight - previewHeight - margin,
          ),
        );
        projectPreview.classList.remove("is-anchored");
        projectPreview.classList.add("is-visible");
        startPreviewMotion();
      });

      row.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || activePreviewRow !== row) return;
        const margin = 20;
        targetX = Math.max(
          margin,
          Math.min(
            event.clientX + 28,
            window.innerWidth - previewWidth - margin,
          ),
        );
        targetY = Math.max(
          margin,
          Math.min(
            event.clientY + 24,
            window.innerHeight - previewHeight - margin,
          ),
        );
        targetRotation = Math.max(
          -3,
          Math.min((event.movementX || 0) * 0.12, 3),
        );
        startPreviewMotion();
      });

      row.addEventListener("pointerleave", () => {
        if (activePreviewRow !== row) return;
        activePreviewRow = null;
        projectPreview.classList.remove("is-visible");
      });
    });
  }

  projectRows.forEach((row) => {
    row.addEventListener("focus", () => {
      if (finePointer.matches && row.matches(":focus-visible")) {
        activePreviewRow = row;
        setProjectPreviewImage(row);
        const rect = row.getBoundingClientRect();
        const margin = 20;
        targetX = Math.max(
          margin,
          Math.min(
            rect.right - previewWidth - 18,
            window.innerWidth - previewWidth - margin,
          ),
        );
        targetY = Math.max(
          margin,
          Math.min(
            rect.top + (rect.height - previewHeight) / 2,
            window.innerHeight - previewHeight - margin,
          ),
        );
        targetRotation = 0;
        projectPreview.classList.add("is-anchored", "is-visible");
        if (!reduceMotion.matches) startPreviewMotion();
        else {
          currentX = targetX;
          currentY = targetY;
          projectPreview.style.setProperty("--preview-x", `${currentX}px`);
          projectPreview.style.setProperty("--preview-y", `${currentY}px`);
        }
      }
    });

    row.addEventListener("blur", () => {
      if (activePreviewRow === row) activePreviewRow = null;
      projectPreview.classList.remove("is-visible", "is-anchored");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const sections = document.querySelectorAll("main section[id]");
const dockLinks = document.querySelectorAll(".dock-link[href^='#']");
const floatingDock = document.querySelector(".floating-dock");
const dockIndicator = document.querySelector(".dock-indicator");

const setActiveDockLink = (link) => {
  if (!link || !floatingDock || !dockIndicator) return;
  dockLinks.forEach((dockLink) => {
    const active = dockLink === link;
    dockLink.classList.toggle("is-active", active);
    if (active) dockLink.setAttribute("aria-current", "page");
    else dockLink.removeAttribute("aria-current");
  });

  const linkRect = link.getBoundingClientRect();
  const dockRect = floatingDock.getBoundingClientRect();
  const x = linkRect.left - dockRect.left - floatingDock.clientLeft - 8;
  dockIndicator.style.width = `${linkRect.width}px`;
  dockIndicator.style.setProperty("--dock-indicator-x", `${x}px`);
};

dockLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    // Lenis chal rahi ho to usi se scroll karo, warna native smooth.
    // Dono ek sath chalein to page upar-neeche bounce karta hai.
    if (window.__lenis && !reduceMotion.matches) {
      window.__lenis.scrollTo(target, { offset: -88 });
    } else {
      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }
    history.replaceState(null, "", link.getAttribute("href"));
    setActiveDockLink(link);
  });
});

if (dockLinks.length) {
  setActiveDockLink(
    document.querySelector(".dock-link.is-active") || dockLinks[0],
  );
  window.addEventListener("resize", () => {
    setActiveDockLink(
      document.querySelector(".dock-link.is-active") || dockLinks[0],
    );
  });
}

if ("IntersectionObserver" in window && sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visibleSection) return;
      const activeLink = document.querySelector(
        `.dock-link[href="#${visibleSection.target.id}"]`,
      );
      setActiveDockLink(activeLink);
    },
    { threshold: 0, rootMargin: "-40% 0px -50% 0px" },
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

const isFormControl = (target) =>
  target instanceof Element &&
  target.matches("input, textarea, select, [contenteditable='true']");

document.addEventListener("focusin", (event) => {
  if (mobileViewport.matches && isFormControl(event.target)) {
    document.body.classList.add("dock-input-focused");
  }
});

document.addEventListener("focusout", () => {
  window.requestAnimationFrame(() => {
    if (!isFormControl(document.activeElement)) {
      document.body.classList.remove("dock-input-focused");
    }
  });
});

const copyEmailButton = document.querySelector(".copy-email");
if (copyEmailButton) {
  const copyLabel = copyEmailButton.querySelector(".copy-email-label");
  let copyResetTimer;

  copyEmailButton.addEventListener("click", async () => {
    const email = copyEmailButton.dataset.copy;
    if (!email || !copyLabel) return;

    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = email;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand("copy");
      temporaryInput.remove();

      if (!copied) {
        copyLabel.textContent = "Copy failed";
        copyEmailButton.setAttribute(
          "aria-label",
          "Copy failed. Try selecting the email address.",
        );
        return;
      }
    }

    window.clearTimeout(copyResetTimer);
    copyLabel.textContent = "Copied";
    copyEmailButton.setAttribute("aria-label", "Email copied");
    copyEmailButton.classList.add("is-copied");
    copyResetTimer = window.setTimeout(() => {
      copyLabel.textContent = "Copy email";
      copyEmailButton.setAttribute("aria-label", "Copy email address");
      copyEmailButton.classList.remove("is-copied");
    }, 2000);
  });
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const formStatus = document.querySelector("#contact-form-status");
  const submitButton = contactForm.querySelector(".form-submit");
  const initialButtonMarkup = submitButton?.innerHTML;
  const nameInput = contactForm.querySelector("#contact-name");
  const emailInput = contactForm.querySelector("#contact-form-email");
  const messageInput = contactForm.querySelector("#contact-message");

  const setFieldError = (input, message) => {
    const error = document.querySelector(
      `#${input.getAttribute("aria-describedby")}`,
    );
    input.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) error.textContent = message;
  };

  const validateContactForm = () => {
    const errors = [
      {
        input: nameInput,
        message:
          nameInput.value.trim().length >= 2
            ? ""
            : "Please enter your name (at least 2 characters).",
      },
      {
        input: emailInput,
        message: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())
          ? ""
          : "Please enter a valid email address.",
      },
      {
        input: messageInput,
        message:
          messageInput.value.trim().length >= 20
            ? ""
            : "Please enter a message with at least 20 characters.",
      },
    ];

    errors.forEach(({ input, message }) => setFieldError(input, message));
    return errors.find(({ message }) => message);
  };

  contactForm.addEventListener("input", (event) => {
    if (
      !(
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
    )
      return;
    let message = "";
    if (event.target === nameInput && nameInput.value.trim().length < 2) {
      message = "Please enter your name (at least 2 characters).";
    } else if (
      event.target === emailInput &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())
    ) {
      message = "Please enter a valid email address.";
    } else if (
      event.target === messageInput &&
      messageInput.value.trim().length < 20
    ) {
      message = "Please enter a message with at least 20 characters.";
    }
    setFieldError(event.target, message);
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.classList.remove("is-error");
    }
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.classList.remove("is-error");
    }

    const firstInvalidField = validateContactForm();
    if (firstInvalidField) {
      firstInvalidField.input.focus();
      return;
    }
    if (!submitButton || !formStatus) return;

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    await new Promise((resolve) => window.setTimeout(resolve, 800));
    contactForm.reset();
    contactForm
      .querySelectorAll("[aria-invalid]")
      .forEach((input) => input.removeAttribute("aria-invalid"));
    contactForm.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    formStatus.textContent =
      "Thanks — the form passed validation. Connect a form service to receive submissions.";
    submitButton.innerHTML = initialButtonMarkup;
    submitButton.disabled = false;
  });
}

/* Cursor bubble: reveals the name behind the hero title and swaps KASHIF for KHAN in the footer */
if (cursor && finePointer.matches && !reduceMotion.matches) {
  const bubble = document.createElement("div");
  bubble.className = "cursor-bubble";
  bubble.setAttribute("aria-hidden", "true");
  document.body.append(bubble);

  // Adaptive glint: bubble ki chamak jo neeche wale rang ko apnati hai
  const glint = document.createElement("div");
  glint.className = "cursor-bubble-glint";
  glint.setAttribute("aria-hidden", "true");
  document.body.append(glint);

  // 35% bara bubble: 240px -> 324px (reveal window bhi sath barhegi)
  const MAX_R = 162;
  const zones = [
    {
      name: "hero",
      host: document.querySelector(".hero"),
      layer: document.querySelector(".hero-name"),
      base: document.querySelector(".hero-title"),
      shift: false,
    },
    {
      name: "footer",
      host: document.querySelector(".footer-wordmark-wrap"),
      layer: document.querySelector(".footer-wordmark-reveal"),
      base: document.querySelector(".footer-wordmark"),
      shift: true,
    },
  ].filter((zone) => zone.host && zone.layer);

  let px = -999;
  let py = -999;
  let bx = -999;
  let by = -999;
  let radius = 0;
  let targetRadius = 0;
  let activeZone = null;
  let shownZone = null;
  let bubbleFrame = 0;

  const zoneFor = (target) => {
    if (!(target instanceof Element)) return null;
    if (target.closest(".floating-dock, .site-header, .mobile-menu"))
      return null;
    return zones.find((zone) => zone.host.contains(target)) || null;
  };

  const tick = () => {
    bx += (px - bx) * 0.2;
    by += (py - by) * 0.2;
    radius += (targetRadius - radius) * 0.16;

    bubble.style.transform = `translate3d(${bx - MAX_R}px, ${by - MAX_R}px, 0) scale(${Math.max(radius / MAX_R, 0.001)})`;
    bubble.classList.toggle("is-on", radius > 1);
    glint.style.transform = bubble.style.transform;
    glint.classList.toggle("is-on", radius > 1);

    zones.forEach((zone) => {
      const rect = zone.layer.getBoundingClientRect();
      const r = zone === shownZone ? radius * 0.97 : 0;
      zone.layer.style.setProperty("--reveal-x", `${bx - rect.left}px`);
      zone.layer.style.setProperty("--reveal-y", `${by - rect.top}px`);
      zone.layer.style.setProperty("--reveal-r", `${Math.max(r, 0.5)}px`);
      if (zone.base) {
        const brect = zone.base.getBoundingClientRect();
        zone.base.style.setProperty("--reveal-x", `${bx - brect.left}px`);
        zone.base.style.setProperty("--reveal-y", `${by - brect.top}px`);
        zone.base.style.setProperty("--reveal-r", `${Math.max(r, 0.5)}px`);
      }
      if (zone.shift)
        zone.layer.style.setProperty(
          "--reveal-shift",
          `${(bx - (rect.left + rect.width / 2)) * 0.3}px`,
        );
    });

    const settling =
      Math.abs(px - bx) > 0.2 ||
      Math.abs(py - by) > 0.2 ||
      Math.abs(targetRadius - radius) > 0.2;
    if (settling) {
      bubbleFrame = window.requestAnimationFrame(tick);
    } else {
      bubbleFrame = 0;
      if (!activeZone) shownZone = null;
    }
  };

  const startBubble = () => {
    if (!bubbleFrame) bubbleFrame = window.requestAnimationFrame(tick);
  };

  const setZone = (zone) => {
    activeZone = zone;
    if (zone) {
      if (zone !== shownZone && radius < 1) {
        bx = px;
        by = py;
      }
      shownZone = zone;
    }
    targetRadius = zone ? MAX_R : 0;
    startBubble();
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      px = event.clientX;
      py = event.clientY;
      if (bx < -900) {
        bx = px;
        by = py;
      }
      setZone(zoneFor(event.target));
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      if (px < -900) return;
      setZone(zoneFor(document.elementFromPoint(px, py)));
    },
    { passive: true },
  );

  document.documentElement.addEventListener("mouseleave", () => setZone(null));
}

/* ===== Scroll-driven canvas background (Folioblox motion) =====
   Frames: assets/ezgif-frame-001.jpg ... ezgif-frame-300.jpg
   NOTE: agar frames ki tadad 300 se kam ya zyada ho to sirf
   TOTAL_FRAMES ka number badal do, baqi code khud sambhal lega. */
(function () {
  const TOTAL_FRAMES = 300;
  const FRAME_PATH = "assets/ezgif-frame-";
  const canvas = document.getElementById("canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // Store GPU-decoded frames
  const frames = new Array(TOTAL_FRAMES);

  let currentFrame = 0;
  let lastDrawnFrame = -1;

  // 3-digit frame filename, tumhare folder ke mutabiq
  function getFrameSrc(index) {
    const frameNum = String(index + 1).padStart(3, "0");
    return FRAME_PATH + frameNum + ".jpg";
  }

  // Responsive canvas sizing matched to screen pixels
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(window.innerWidth * dpr);
    const h = Math.round(window.innerHeight * dpr);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const frameIndex = Math.min(
      TOTAL_FRAMES - 1,
      Math.max(0, Math.round(currentFrame)),
    );
    drawFrame(frameIndex);
  }

  // Nearest loaded frame ka INDEX (na milne par -1).
  // Index is liye chahiye taake pata chale asal me kaunsa frame
  // draw hua - warna load hone ke baad bhi canvas refresh nahi hota.
  function findNearestLoadedIndex(targetIndex) {
    if (frames[targetIndex]) return targetIndex;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && frames[prev]) return prev;
      const next = targetIndex + offset;
      if (next < TOTAL_FRAMES && frames[next]) return next;
    }
    return frames[0] ? 0 : -1;
  }

  // Render frame edge-to-edge covering full screen.
  // Wapas karta hai asal me draw hua frame index (-1 agar kuch nahi).
  function drawFrame(targetIndex) {
    const idx = findNearestLoadedIndex(targetIndex);
    if (idx === -1) return -1;
    const frame = frames[idx];

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = frame.width || frame.naturalWidth || 1280;
    const ih = frame.height || frame.naturalHeight || 720;

    // Cover fit: edge-to-edge without black margins
    const scale = Math.max(cw / iw, ch / ih);
    const dw = Math.ceil(iw * scale);
    const dh = Math.ceil(ih * scale);
    const dx = Math.floor((cw - dw) / 2);
    const dy = Math.floor((ch - dh) / 2);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(frame, 0, 0, iw, ih, dx, dy, dw, dh);
    return idx;
  }

  // Fail ho chuke frames dobara fetch na hon (warna har rAF pe 404 storm)
  const failedFrames = new Set();
  const loadingPromises = new Map();

  // Decode frame asynchronously into GPU bitmap memory (dedup ke sath)
  function loadSingleFrame(index) {
    if (frames[index]) return Promise.resolve(frames[index]);
    if (failedFrames.has(index)) return Promise.resolve(null);
    if (loadingPromises.has(index)) return loadingPromises.get(index);
    const p = loadSingleFrameInner(index).then(
      (res) => {
        loadingPromises.delete(index);
        return res;
      },
      () => {
        loadingPromises.delete(index);
        return null;
      },
    );
    loadingPromises.set(index, p);
    return p;
  }

  async function loadSingleFrameInner(index) {
    const src = getFrameSrc(index);

    if ("createImageBitmap" in window) {
      try {
        const res = await fetch(src);
        const blob = await res.blob();
        const bmp = await createImageBitmap(blob, {
          imageOrientation: "none",
          premultiplyAlpha: "none",
        });
        frames[index] = bmp;
        return bmp;
      } catch (e) {}
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        frames[index] = img;
        resolve(img);
      };
      img.onerror = () => {
        failedFrames.add(index);
        resolve(null);
      };
    });
  }

  // Preload & decode all frames
  async function preloadAllFrames() {
    await loadSingleFrame(0);
    resizeCanvas();

    const queue = [];
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      queue.push(i);
    }

    const CONCURRENCY = 16;
    const workers = Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length > 0) {
        const idx = queue.shift();
        await loadSingleFrame(idx);
      }
    });

    await Promise.all(workers);
  }

  // Reduced motion: sirf pehla frame dikhao, animation band
  if (reduceMotion) {
    loadSingleFrame(0).then(() => resizeCanvas());
    window.addEventListener("resize", resizeCanvas, { passive: true });
    return;
  }

  // Initialize Lenis smooth scroll (agar lenis.min.js load hui ho)
  let lenis = null;
  if (typeof Lenis !== "undefined" && !window.__lenis) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
      infinite: false,
    });
    window.__lenis = lenis;
  }

  // Animation render loop
  function render(time) {
    if (lenis) {
      lenis.raf(time);
    }

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const progress = lenis
      ? lenis.progress
      : Math.min(1, Math.max(0, scrollY / maxScroll));

    const targetFrame = progress * (TOTAL_FRAMES - 1);

    // Direct mapping: frame content ke sath bilkul lockstep chale.
    // (Pehle yahan extra LERP tha, jo Lenis ki smoothing ke upar
    //  doosri delay lagata tha - isi se background aur content
    //  do alag scrollers lagte the.)
    currentFrame = targetFrame;

    const frameIndex = Math.min(
      TOTAL_FRAMES - 1,
      Math.max(0, Math.round(currentFrame)),
    );
    // Demand loading: scroll position ke aas paas wale frames foran
    // mangwao, taake tez scroll preload se aage nikalne par bhi
    // background atke nahi (fail frames skip ho jate hain)
    for (let d = -2; d <= 2; d++) {
      const idx = frameIndex + d;
      if (idx >= 0 && idx < TOTAL_FRAMES) loadSingleFrame(idx);
    }
    // Asal me dikhaya gaya frame track karo (nearest-loaded fallback
    // ki wajah se ye target se mukhtalif ho sakta hai) - taake frame
    // load hote hi agle rAF me canvas refresh ho, dobara scroll ka
    // intezar na karna pare
    if (frameIndex !== lastDrawnFrame) {
      const drawn = drawFrame(frameIndex);
      if (drawn !== -1) lastDrawnFrame = drawn;
    }

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });

  preloadAllFrames();
  resizeCanvas();
  requestAnimationFrame(render);
})();

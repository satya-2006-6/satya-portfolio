/* ==========================================================================
   Portfolio Interactivity — Vanilla JavaScript
   Features:
   - Sticky header & active section navigation indicator
   - Accessible mobile navigation drawer
   - Scroll-triggered reveal animations (respecting prefers-reduced-motion)
   - Interactive AURA BOUTIQUE demo screenshot switcher
   - Fullscreen screenshot lightbox with keyboard navigation
   - Contact form client-side validation & confirmation state
   ========================================================================== */

(function () {
  "use strict";

  const AURA_SLIDES = [
    {
      src: "assets/aura-home.png",
      address: "aura-boutique-demo / home",
      title: "AURA BOUTIQUE — Homepage (Demo)",
      counter: "01 / 03 · Demo Project",
      alt: "AURA BOUTIQUE demo homepage featuring editorial hero imagery, centered serif wordmark, navigation bar, and call-to-action buttons",
      captionStrong: "Editorial Homepage:",
      captionBody:
        "Announcement bar, centered serif wordmark, minimal navigation with search and bag badge, and a full-bleed campaign hero with dual CTAs.",
    },
    {
      src: "assets/aura-shop.png",
      address: "aura-boutique-demo / shop",
      title: "AURA BOUTIQUE — The Collection (Demo)",
      counter: "02 / 03 · Demo Project",
      alt: "AURA BOUTIQUE demo shop page displaying category counts, size selector sidebar, sort dropdown, and 3-column product grid",
      captionStrong: "Collection Catalog:",
      captionBody:
        "Breadcrumb navigation, left filter sidebar with category counts and size selector grid, sort dropdown, and a 3-column product showcase with status tags.",
    },
    {
      src: "assets/aura-contact.png",
      address: "aura-boutique-demo / contact",
      title: "AURA BOUTIQUE — Client Concierge (Demo)",
      counter: "03 / 03 · Demo Project",
      alt: "AURA BOUTIQUE demo contact page showing showroom details on the left and a white inquiry form card on the right",
      captionStrong: "Client Concierge:",
      captionBody:
        "Asymmetric two-column layout pairing hairline-separated studio details with an elevated pure-white inquiry form card.",
    },
  ];

  // ---------- Current Year ----------
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- Sticky Header State ----------
  const header = document.getElementById("siteHeader");
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 18);
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  // ---------- Active Nav Scroll-Spy ----------
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      if (!id || !id.startsWith("#")) return null;
      return document.querySelector(id);
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", matches);
    });
  }

  if (sections.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  // Clear active highlight when scrolled back near the hero top
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY < 160) {
        navLinks.forEach((link) => link.classList.remove("is-active"));
      }
    },
    { passive: true }
  );

  // ---------- Mobile Navigation Drawer ----------
  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const mobileNav = document.getElementById("mobileNav");
  const mobileBackdrop = document.getElementById("mobileNavBackdrop");
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));

  function openMobileNav() {
    if (!mobileNav || !mobileBackdrop || !menuToggle) return;
    mobileBackdrop.hidden = false;
    mobileNav.classList.add("is-open");
    mobileNav.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    if (menuClose) menuClose.focus();
  }

  function closeMobileNav(returnFocus) {
    if (!mobileNav || !mobileBackdrop || !menuToggle) return;
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileBackdrop.hidden = true;
    document.body.classList.remove("no-scroll");
    if (returnFocus) menuToggle.focus();
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", openMobileNav);
  }
  if (menuClose) {
    menuClose.addEventListener("click", () => closeMobileNav(true));
  }
  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", () => closeMobileNav(true));
  }
  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => closeMobileNav(false));
  });

  // ---------- Subtle Scroll Reveals ----------
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // ---------- AURA BOUTIQUE Interactive View Switcher ----------
  const viewTabs = Array.from(document.querySelectorAll(".view-tab"));
  const showcasePanel = document.getElementById("showcasePanel");
  const showcaseAddress = document.getElementById("showcaseAddress");
  const showcaseImage = document.getElementById("showcaseImage");
  const showcaseImageBtn = document.getElementById("showcaseImageBtn");
  const showcaseCaption = document.getElementById("showcaseCaption");
  const openCurrentBtn = document.getElementById("openCurrentLightbox");

  let currentSlideIndex = 0;
  let switchTimer = null;

  function renderShowcaseSlide(index) {
    const slide = AURA_SLIDES[index];
    if (!slide) return;
    currentSlideIndex = index;

    viewTabs.forEach((tab, i) => {
      const isActive = i === index;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      if (isActive && showcasePanel) {
        showcasePanel.setAttribute("aria-labelledby", tab.id);
      }
    });

    if (showcaseAddress) {
      showcaseAddress.textContent = slide.address;
    }

    if (showcaseImage) {
      if (switchTimer) {
        window.clearTimeout(switchTimer);
        switchTimer = null;
      }
      showcaseImage.classList.add("is-switching");
      switchTimer = window.setTimeout(() => {
        showcaseImage.src = slide.src;
        showcaseImage.alt = slide.alt;
        showcaseImage.classList.remove("is-switching");
        switchTimer = null;
      }, 140);
    }

    if (showcaseImageBtn) {
      showcaseImageBtn.setAttribute(
        "aria-label",
        "Open " + slide.title + " screenshot in fullscreen viewer"
      );
    }

    if (showcaseCaption) {
      showcaseCaption.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = slide.captionStrong + " ";
      showcaseCaption.appendChild(strong);
      showcaseCaption.appendChild(document.createTextNode(slide.captionBody));
    }
  }

  viewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.index);
      if (!Number.isNaN(idx)) renderShowcaseSlide(idx);
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const dir = event.key === "ArrowRight" ? 1 : -1;
      const nextIdx = (currentSlideIndex + dir + AURA_SLIDES.length) % AURA_SLIDES.length;
      renderShowcaseSlide(nextIdx);
      viewTabs[nextIdx].focus();
    });
  });

  // ---------- Fullscreen Lightbox Modal ----------
  const lightbox = document.getElementById("lightbox");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxTriggers = Array.from(document.querySelectorAll("[data-lightbox-index]"));

  let lightboxIndex = 0;
  let lastFocusedEl = null;

  function updateLightboxContent(index) {
    const slide = AURA_SLIDES[index];
    if (!slide) return;
    lightboxIndex = index;

    if (lightboxImage) {
      lightboxImage.src = slide.src;
      lightboxImage.alt = slide.alt;
    }
    if (lightboxTitle) lightboxTitle.textContent = slide.title;
    if (lightboxCounter) lightboxCounter.textContent = slide.counter;
    if (lightboxCaption) {
      lightboxCaption.textContent = slide.captionStrong + " " + slide.captionBody;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    updateLightboxContent(index);
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function stepLightbox(dir) {
    const nextIdx = (lightboxIndex + dir + AURA_SLIDES.length) % AURA_SLIDES.length;
    updateLightboxContent(nextIdx);
  }

  if (showcaseImageBtn) {
    showcaseImageBtn.addEventListener("click", () => openLightbox(currentSlideIndex));
  }
  if (openCurrentBtn) {
    openCurrentBtn.addEventListener("click", () => openLightbox(currentSlideIndex));
  }
  lightboxTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.lightboxIndex);
      if (!Number.isNaN(idx)) openLightbox(idx);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      // Close whenever clicking outside the image, nav controls, close button, or caption/title text
      const keepOpen = event.target.closest(
        "#lightboxImage, .lightbox-nav, #lightboxClose, #lightboxTitle, #lightboxCounter, #lightboxCaption"
      );
      if (!keepOpen) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (mobileNav && mobileNav.classList.contains("is-open")) {
        closeMobileNav(true);
      }
    } else if (lightbox && !lightbox.hidden) {
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    }
  });

  // ---------- Copy Email Button ----------
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyFeedback = document.getElementById("copyFeedback");
  let copyTimer = null;

  function fallbackCopyText(text) {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  function showCopyFeedback(message) {
    if (!copyFeedback) return;
    copyFeedback.textContent = message;
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copyFeedback.textContent = "";
      copyTimer = null;
    }, 2600);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "";
      if (!email) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = fallbackCopyText(email);
        }
      } else {
        copied = fallbackCopyText(email);
      }

      showCopyFeedback(copied ? "Copied" : "Copy failed — please copy manually");
    });
  }

  // ---------- Contact Form Validation ----------
  const contactForm = document.getElementById("contactForm");
  const fullNameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const fullNameError = document.getElementById("fullNameError");
  const emailError = document.getElementById("emailError");
  const messageError = document.getElementById("messageError");
  const formStatus = document.getElementById("formStatus");

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateField(input) {
    if (!input) return true;
    const value = input.value.trim();

    if (input === fullNameInput) {
      if (!value) {
        setFieldError(input, fullNameError, "Please enter your name.");
        return false;
      }
      setFieldError(input, fullNameError, "");
      return true;
    }

    if (input === emailInput) {
      if (!value) {
        setFieldError(input, emailError, "Please enter your email address.");
        return false;
      }
      if (!EMAIL_PATTERN.test(value)) {
        setFieldError(input, emailError, "Please enter a valid email address.");
        return false;
      }
      setFieldError(input, emailError, "");
      return true;
    }

    if (input === messageInput) {
      if (!value) {
        setFieldError(input, messageError, "Please share a few details about your project.");
        return false;
      }
      if (value.length < 12) {
        setFieldError(input, messageError, "Please write at least 12 characters.");
        return false;
      }
      setFieldError(input, messageError, "");
      return true;
    }

    return true;
  }

  [fullNameInput, emailInput, messageInput].forEach((input) => {
    if (!input) return;
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        validateField(input);
      }
    });
  });

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (formStatus) formStatus.hidden = true;

      const isNameValid = validateField(fullNameInput);
      const isEmailValid = validateField(emailInput);
      const isMessageValid = validateField(messageInput);

      if (!isNameValid) {
        fullNameInput.focus();
        return;
      }
      if (!isEmailValid) {
        emailInput.focus();
        return;
      }
      if (!isMessageValid) {
        messageInput.focus();
        return;
      }

      const senderName = fullNameInput.value.trim();
      const serviceSelect = document.getElementById("service");
      const selectedService = serviceSelect ? serviceSelect.value : "Website Inquiry";

      if (formStatus) {
        formStatus.textContent = "";
        const heading = document.createElement("strong");
        heading.textContent = "Thank you, " + senderName + ".";
        const body = document.createElement("span");
        body.textContent =
          'Your "' +
          selectedService +
          '" inquiry passed validation, but this demo form does not send emails yet. Please email satya.webstudios@gmail.com directly or connect a form backend before publishing.';
        formStatus.appendChild(heading);
        formStatus.appendChild(body);
        formStatus.hidden = false;
      }

      contactForm.reset();
      [fullNameInput, emailInput, messageInput].forEach((input) => {
        if (input) input.setAttribute("aria-invalid", "false");
      });
    });
  }
})();

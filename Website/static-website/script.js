document.addEventListener("DOMContentLoaded", () => {

  // ─── Typewriter ────────────────────────────────────────────────────────────
  const typeEl = document.getElementById("typewriter-text");
  if (typeEl) {
    const words    = ["visual.", "simple.", "fast.", "yours."];
    let   wordIdx  = 0;
    let   charIdx  = 0;
    let   deleting = false;

    function tick() {
      const word    = words[wordIdx];
      const current = word.slice(0, charIdx);
      typeEl.textContent = current;

      let delay = deleting ? 55 : 110;

      if (!deleting && charIdx === word.length) {
        // finished typing — pause then delete
        delay = 2200;
        deleting = true;
      } else if (deleting && charIdx === 0) {
        // finished deleting — move to next word
        deleting = false;
        wordIdx  = (wordIdx + 1) % words.length;
        delay    = 400;
      }

      charIdx += deleting ? -1 : 1;
      setTimeout(tick, delay);
    }

    // small initial delay so the page settles first
    setTimeout(tick, 600);
  }

  // ─── Scroll-driven screenshot reveal (lerp + RAF) ─────────────────────────
  const screenshot = document.querySelector(".hero-screenshot");

  if (screenshot) {
    const START_TILT  = 32;
    const END_TILT    = 0;
    const START_SCALE = 0.88;
    const END_SCALE   = 1.0;

    // Current rendered values (start hidden/tilted)
    let curTilt    = START_TILT;
    let curScale   = START_SCALE;
    let curOpacity = 0;

    // Target values updated on scroll
    let tgtTilt    = START_TILT;
    let tgtScale   = START_SCALE;
    let tgtOpacity = 0;

    // Lerp factor — lower = slower/smoother (0.05–0.10 is the sweet spot)
    const LERP = 0.055;

    function lerp(a, b, t) { return a + (b - a) * t; }

    // RAF loop — runs every frame, smoothly chases the target
    function rafLoop() {
      curTilt    = lerp(curTilt,    tgtTilt,    LERP);
      curScale   = lerp(curScale,   tgtScale,   LERP);
      curOpacity = lerp(curOpacity, tgtOpacity, LERP);

      screenshot.style.transform =
        `perspective(1000px) rotateX(${curTilt.toFixed(3)}deg) scale(${curScale.toFixed(4)})`;
      screenshot.style.opacity = curOpacity.toFixed(4);

      requestAnimationFrame(rafLoop);
    }

    // Scroll handler only updates targets — no direct style writes here
    function onScroll() {
      const rect = screenshot.getBoundingClientRect();
      const vh   = window.innerHeight;

      // Progress: 0 when just entering viewport, 1 when fully visible
      const raw      = (vh - rect.top) / (vh * 0.65 + rect.height * 0.35);
      const progress = Math.min(Math.max(raw, 0), 1);
      // Power-4 ease-out: slow start, quick finish — feels natural
      const eased    = 1 - Math.pow(1 - progress, 4);

      tgtTilt    = START_TILT  - (START_TILT  - END_TILT)   * eased;
      tgtScale   = START_SCALE + (END_SCALE   - START_SCALE) * eased;
      tgtOpacity = eased;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();        // set initial targets
    rafLoop();         // start the animation loop
  }

  // ─── Waitlist form ──────────────────────────────────────────────────────────
  const waitlistForm = document.getElementById("waitlist-form");
  if (waitlistForm) {
    waitlistForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = waitlistForm.querySelector("button");
      btn.innerText = "Joining...";
      btn.disabled = true;
      setTimeout(() => {
        btn.innerText = "Joined ✓";
        btn.style.background = "#399D92";
        waitlistForm.querySelector("input").value = "";
        btn.disabled = false;
      }, 800);
    });
  }

  // ─── Pro Notify button ──────────────────────────────────────────────────────
  const notifyBtn = document.querySelector(".pro-notify-btn");
  if (notifyBtn) {
    notifyBtn.addEventListener("click", () => {
      notifyBtn.innerText = "We'll let you know!";
      notifyBtn.disabled = true;
      notifyBtn.style.opacity = "0.7";
    });
  }

  // ─── Survey ──────────────────────────────────────────────────────────────
  const submitBtn     = document.getElementById("survey-submit-btn");
  const surveySuccess = document.getElementById("survey-success");
  const surveyList    = document.getElementById("survey-list");
  const otherCb       = document.getElementById("other-feature-cb");
  const otherText     = document.getElementById("other-feature-text");

  // Toggle Other text input
  if (otherCb && otherText) {
    otherCb.addEventListener("change", () => {
      otherText.style.display = otherCb.checked ? "block" : "none";
      if (otherCb.checked) otherText.focus();
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      submitBtn.textContent = "Submitting…";
      submitBtn.disabled = true;
      setTimeout(() => {
        if (surveyList)    surveyList.style.display    = "none";
        if (surveySuccess) surveySuccess.style.display = "block";
      }, 700);
    });
  }

  // ─── Lightbox ─────────────────────────────────────────────────────────────
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.querySelector(".lightbox-close");
  const featureImages = document.querySelectorAll(".feature-card-img-wrap img");

  if (lightbox && lightboxImg && lightboxClose) {
    featureImages.forEach(img => {
      img.style.cursor = "pointer";
      img.addEventListener("click", () => {
        lightboxImg.src = img.src;
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden"; // Prevent background scroll
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      document.body.style.overflow = "";
      setTimeout(() => { lightboxImg.src = ""; }, 300); // clear after transition
    };

    lightboxClose.addEventListener("click", closeLightbox);
    
    // Close on clicking outside the image
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Close on escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("active")) {
        closeLightbox();
      }
    });
  }

});

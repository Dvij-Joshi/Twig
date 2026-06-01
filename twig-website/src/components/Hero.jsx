import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
  const screenshotRef = React.useRef(null);
  const navigate = useNavigate();
  const [downloadCount, setDownloadCount] = React.useState(null);

  useEffect(() => {
    // Fetch download count
    fetch('https://twig-server.onrender.com/api/downloads')
      .then(res => res.json())
      .then(data => setDownloadCount(data.count))
      .catch(err => console.error("Failed to fetch download count", err));

    // 1. Typewriter effect
    const words = ["visual.", "intuitive.", "powerful.", "yours."];
    let i = 0;
    let timer;

    const typeWriter = () => {
      const el = document.getElementById("typewriter-text");
      if (!el) return;

      const word = words[i];
      let charIndex = 0;
      el.textContent = "";

      const typeChar = () => {
        if (charIndex < word.length) {
          el.textContent += word.charAt(charIndex);
          charIndex++;
          timer = setTimeout(typeChar, 100);
        } else {
          timer = setTimeout(eraseChar, 2000);
        }
      };

      const eraseChar = () => {
        if (charIndex > 0) {
          el.textContent = word.substring(0, charIndex - 1);
          charIndex--;
          timer = setTimeout(eraseChar, 50);
        } else {
          i = (i + 1) % words.length;
          timer = setTimeout(typeChar, 500);
        }
      };

      typeChar();
    };

    typeWriter();

    // 2. Scroll-driven screenshot reveal (lerp + RAF)
    const screenshot = screenshotRef.current;
    let animationFrameId;
    let curTilt = 32, tgtTilt = 32;
    let curScale = 0.88, tgtScale = 0.88;
    let curOpacity = 0, tgtOpacity = 0;
    const LERP = 0.055;
    const START_TILT = 32, END_TILT = 0;
    const START_SCALE = 0.88, END_SCALE = 1.0;

    const lerp = (a, b, t) => a + (b - a) * t;

    const rafLoop = () => {
      curTilt = lerp(curTilt, tgtTilt, LERP);
      curScale = lerp(curScale, tgtScale, LERP);
      curOpacity = lerp(curOpacity, tgtOpacity, LERP);

      if (screenshot) {
        screenshot.style.transform = `perspective(1000px) rotateX(${curTilt.toFixed(3)}deg) scale(${curScale.toFixed(4)})`;
        screenshot.style.opacity = curOpacity.toFixed(4);
      }

      animationFrameId = requestAnimationFrame(rafLoop);
    };

    const onScroll = () => {
      if (!screenshot) return;
      const rect = screenshot.getBoundingClientRect();
      const vh = window.innerHeight;

      // Progress: 0 when just entering viewport, 1 when fully visible
      const raw = (vh - rect.top) / (vh * 0.65 + rect.height * 0.35);
      const progress = Math.min(Math.max(raw, 0), 1);
      // Power-4 ease-out: slow start, quick finish — feels natural
      const eased = 1 - Math.pow(1 - progress, 4);

      tgtTilt = START_TILT - (START_TILT - END_TILT) * eased;
      tgtScale = START_SCALE + (END_SCALE - START_SCALE) * eased;
      tgtOpacity = eased;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();        // set initial targets
    rafLoop();         // start the animation loop

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleDownload = () => {
    navigate('/download');
  };

  return (
    <section id="hero">
      <div className="hero-bg" aria-hidden="true">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <div className="hero-content">
        <div className="hero-main-grid">
          {/* Left: badge + title */}
          <div className="hero-text-side">
            <div className="hero-badge">
              <span className="hero-badge-dot"></span>
              v1.0 &mdash; Free for personal use
            </div>

            <h1 className="hero-title">
              Git,<br/>
              <em>finally</em><br/>
              <span className="hero-type-line"><span id="typewriter-text"></span><span className="type-cursor">|</span></span>
            </h1>
          </div>

          {/* Right: logo */}
          <div className="hero-logo-side">
            <img src="/logo.png" alt="Twig" className="hero-logo-large" />
          </div>
        </div>

        <div className="hero-foot">
          <p className="hero-desc">Enterprise-grade visual Git client &mdash; no terminal required.</p>
          <div className="hero-actions">
            <button className="primary-btn hero-dl-btn" onClick={handleDownload}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download for Windows
            </button>
            <a href="https://github.com/Dvij-Joshi/twig-releases/releases" target="_blank" rel="noopener noreferrer" className="secondary-btn" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>View on GitHub</a>
            <span className="hero-stat-inline">
              <span className="waitlist-dot"></span>
              {downloadCount !== null ? downloadCount.toLocaleString() : "..."}+ downloads
            </span>
          </div>
        </div>
      </div>

      {/* Screenshot reveals on scroll */}
      <div className="hero-visual-block">
        <div className="hero-screenshot" ref={screenshotRef}>
          <img src="/dashboard.png" alt="Twig dashboard" className="dashboard-img" />
        </div>
      </div>

      <div className="hero-proof-bar">
        <div className="container hero-proof-inner">
          <span className="proof-item">Visual Commit Graph</span>
          <span className="proof-sep">/</span>
          <span className="proof-item">One-click Staging</span>
          <span className="proof-sep">/</span>
          <span className="proof-item">Branch Management</span>
          <span className="proof-sep">/</span>
          <span className="proof-item">Inline Diff Viewer</span>
          <span className="proof-sep">/</span>
          <span className="proof-item">No Terminal Required</span>
        </div>
      </div>
    </section>
  );
};

export default Hero;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Download = () => {
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);
  const [downloadCount, setDownloadCount] = useState(null);

  useEffect(() => {
    fetch('https://twig-server.onrender.com/api/downloads')
      .then(res => res.json())
      .then(data => setDownloadCount(data.count))
      .catch(err => console.error("Failed to fetch download count", err));
  }, []);

  const handleDownloadClick = async () => {
    if (!agreedToPolicies) return;
    try {
      await fetch('https://twig-server.onrender.com/api/downloads/increment', {
        method: 'POST'
      });
      setDownloadCount(prev => prev !== null ? prev + 1 : null);
    } catch (e) {
      console.error("Failed to increment download count", e);
    }
    // Redirect to GitHub releases
    window.location.href = "https://github.com/Dvij-Joshi/twig-releases/releases/latest/download/Twig.Setup.1.0.0.exe";
  };

  return (
    <div className="download-page-wrapper">
      {/* Background aesthetic */}
      <div className="hero-bg" aria-hidden="true">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>
      
      <div className="download-container">
        
        {/* Top Section */}
        <div className="download-top">
          <Link to="/" className="download-logo-link">
            <img src="/logo.png" alt="Twig Logo" className="download-top-logo" />
            <span className="download-top-name">Twig</span>
          </Link>
          
          <h1 className="download-heading">Download Twig</h1>
          <p className="download-subtext">Free forever. No account required. Just Git, finally visual.</p>
          
          <div className="download-badge">
            <span className="download-badge-dot"></span>
            v1.0.0 &mdash; Latest Release
          </div>
        </div>

        {/* Middle Section: Two Columns */}
        <div className="download-columns">
          
          {/* Left Column: System Requirements */}
          <div className="download-req-card">
            <h3>System Requirements</h3>
            <ul className="req-list">
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                <span>Windows 10/11 (64-bit)</span>
              </li>
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                <span>4GB RAM minimum</span>
              </li>
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                <span>Git must be installed on system</span>
              </li>
              <li>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                <span>~150MB disk space</span>
              </li>
            </ul>
            <a href="https://git-scm.com/downloads" target="_blank" rel="noopener noreferrer" className="git-link">
              Don't have Git? Download it here &rarr;
            </a>
          </div>

          {/* Right Column: Download Card */}
          <div className="download-main-card">
            <img src="/logo.png" alt="Twig" className="download-main-logo" />
            <h2>Twig for Windows</h2>
            <div className="download-meta">
              <span className="meta-pill">v1.0.0</span>
              <span className="meta-dot">&middot;</span>
              <span className="meta-pill">~120MB</span>
            </div>
            
            <div className="download-counter">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              {downloadCount !== null ? downloadCount.toLocaleString() : "..."} developers downloaded
            </div>

            <div className="download-checkbox">
              <label>
                <input
                  type="checkbox"
                  checked={agreedToPolicies}
                  onChange={(e) => setAgreedToPolicies(e.target.checked)}
                />
                <span>
                  I agree to the <a href="/terms" target="_blank">Terms of Service</a> and <a href="/privacy" target="_blank">Privacy Policy</a>
                </span>
              </label>
            </div>

            <button 
              className="primary-btn download-btn" 
              onClick={handleDownloadClick}
              disabled={!agreedToPolicies}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '8px'}}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download for Windows
            </button>
            <p className="download-coming-soon">Mac and Linux versions coming soon</p>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="download-bottom">
          <div className="download-pills">
            <span className="feature-pill"><span className="check">&check;</span> Free Forever</span>
            <span className="feature-pill"><span className="check">&check;</span> No Account</span>
            <span className="feature-pill"><span className="check">&check;</span> Runs Locally</span>
          </div>
          <Link to="/" className="download-back-link">
            &larr; Back to Main Page
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Download;

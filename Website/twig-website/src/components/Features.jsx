import React, { useState, useEffect } from 'react';

const Features = () => {
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveImage(null);
      }
    };
    if (activeImage) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeImage]);

  return (
    <section id="features">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Everything you need, <br/>nothing you don't.</h2>
          <p className="section-desc">We reimagined the Git experience from the ground up to be intuitive, fast, and beautiful.</p>
        </div>

        <div className="features-grid">
          
          {/* 1 */}
          <div className="feature-card">
            <div className="feature-card-content">
              <div className="feature-icon" style={{ background: '#CC785C', color: 'white' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6a3 3 0 1 0-6 0 3 3 0 0 0 6 0z"/><path d="M12 2v20"/><path d="M6 18a3 3 0 1 0-6 0 3 3 0 0 0 6 0z"/><path d="M6 15v-1a4 4 0 0 1 4-4h2"/></svg>
              </div>
              <h3 className="feature-card-title">Commit Graph</h3>
              <p className="feature-card-desc">See your entire repo history visually. Understand branches, merges, and the timeline of your project at a glance.</p>
            </div>
            <div className="feature-card-img-wrap">
              <img src="/assets/graph.png" alt="Commit Graph" style={{ cursor: 'pointer' }} onClick={() => setActiveImage('/assets/graph.png')} />
            </div>
          </div>

          {/* 2 */}
          <div className="feature-card">
            <div className="feature-card-content">
              <div className="feature-icon" style={{ background: '#2E8B57', color: 'white' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>
              </div>
              <h3 className="feature-card-title">Staging Area</h3>
              <p className="feature-card-desc">Stage files and commit without terminal. Select exactly which changes to include in your next commit with precision.</p>
            </div>
            <div className="feature-card-img-wrap">
              <img src="/assets/staging.png" alt="Staging Area" style={{ cursor: 'pointer' }} onClick={() => setActiveImage('/assets/staging.png')} />
            </div>
          </div>

          {/* 3 */}
          <div className="feature-card">
            <div className="feature-card-content">
              <div className="feature-icon" style={{ background: '#E5E5E5', color: '#333' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
              </div>
              <h3 className="feature-card-title">Branch Management</h3>
              <p className="feature-card-desc">Create, merge, and delete branches visually. Switch context safely without fear of losing uncommitted work.</p>
            </div>
            <div className="feature-card-img-wrap">
              <img src="/assets/Branch.png" alt="Branch Management" style={{ cursor: 'pointer' }} onClick={() => setActiveImage('/assets/Branch.png')} />
            </div>
          </div>

          {/* 4 */}
          <div className="feature-card">
            <div className="feature-card-content">
              <div className="feature-icon" style={{ background: '#E5E1DD', color: '#333' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/><line x1="12" y1="12" x2="12" y2="18"/></svg>
              </div>
              <h3 className="feature-card-title">Diff Viewer</h3>
              <p className="feature-card-desc">See exactly what changed, line by line. Syntax highlighted diffs make reviewing code before committing a breeze.</p>
            </div>
            <div className="feature-card-img-wrap">
              <img src="/assets/Diff-Viewer.png" alt="Diff Viewer" style={{ cursor: 'pointer' }} onClick={() => setActiveImage('/assets/Diff-Viewer.png')} />
            </div>
          </div>

        </div>
      </div>

      {/* Lightbox */}
      <div id="lightbox" className={`lightbox ${activeImage ? 'active' : ''}`} onClick={(e) => { if(e.target.id === 'lightbox') setActiveImage(null); }}>
        <span className="lightbox-close" onClick={() => setActiveImage(null)}>&times;</span>
        <img id="lightbox-img" className="lightbox-img" src={activeImage || ''} alt="Feature Screenshot" />
      </div>
    </section>
  );
};

export default Features;

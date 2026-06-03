import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--secondary)' }}>
      <Navbar />

      {/* ── Hero ── */}
      <section id="hero" style={{ position: 'relative', overflow: 'hidden', paddingTop: '140px', paddingBottom: '80px' }}>
        <div className="hero-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2, maxWidth: '900px', margin: '0 auto' }}>
          <div className="hero-badge" style={{ marginBottom: '32px' }}>
            <span className="hero-badge-dot" />
            The story behind the tool
          </div>

          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(52px, 8vw, 88px)',
            fontWeight: 400,
            lineHeight: 1,
            letterSpacing: '-2px',
            color: 'var(--text-main)',
            marginBottom: '32px',
          }}>
            Built out of<br /><em style={{ fontStyle: 'italic', color: '#CC785C' }}>frustration.</em>
          </h1>

          <p style={{
            fontSize: '18px',
            lineHeight: '1.7',
            color: 'var(--text-muted)',
            maxWidth: '600px',
            marginBottom: 0,
          }}>
            Twig started as a tool I built for myself. Then I realized other developers were probably dealing with the same problem.
          </p>
        </div>
      </section>

      {/* ── Origin Story ── */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--outline)' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '64px', alignItems: 'start' }}>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#CC785C', marginBottom: '12px' }}>Origin</p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', fontWeight: 400, color: 'var(--text-main)', lineHeight: 1.2 }}>The story behind Twig</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                While building <strong style={{ color: 'var(--text-main)' }}>NeuroCanopy</strong> with my friend, we kept losing time on things that shouldn't have required so much mental effort — switching branches, understanding commit history, checking what actually changed, staging files for commits.
              </p>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                Every interruption broke our flow. So I started building a solution for myself.
              </p>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                The funny thing is: I never planned to release it. It started as a tool to solve my own frustration, as most of my projects do. Then I realized that if I was facing this problem, other developers probably were too. So I polished it, added bug reporting, cleaned up the UI, and released it for free.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── What Twig Does ── */}
      <section style={{ padding: '80px 0', background: '#FFFFFF', borderTop: '1px solid var(--outline)', borderBottom: '1px solid var(--outline)' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '64px', alignItems: 'start' }}>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#CC785C', marginBottom: '12px' }}>The product</p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', fontWeight: 400, color: 'var(--text-main)', lineHeight: 1.2 }}>What Twig does</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
              {[
                'Interactive commit graph',
                'Commit history & diff inspection',
                'Visual staging & committing',
                'Branch creation & comparison',
                'Push / Pull / Fetch with previews',
                'Repository & remote management',
                'Stash support & .gitignore editor',
                'Git identity settings',
                'Built-in bug reporting & updates',
              ].map((feature, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 0', borderBottom: '1px solid var(--outline)' }}>
                  <span style={{ color: '#CC785C', fontWeight: 700, fontSize: '14px', flexShrink: 0 }}>→</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-main)', lineHeight: 1.4 }}>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section style={{ padding: '80px 0', borderBottom: '1px solid var(--outline)' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '64px', alignItems: 'start' }}>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#CC785C', marginBottom: '12px' }}>Built with</p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', fontWeight: 400, color: 'var(--text-main)', lineHeight: 1.2 }}>The stack</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { label: 'Desktop App', value: 'Electron + React + TypeScript' },
                { label: 'Backend', value: 'Node.js + Express + MongoDB Atlas' },
                { label: 'Deployed on', value: 'Vercel + Render' },
                { label: 'Security', value: 'Helmet, CORS, rate limiting, input validation' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: '20px', borderBottom: '1px solid var(--outline)' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Vision ── */}
      <section style={{ padding: '80px 0', borderBottom: '1px solid var(--outline)' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '64px', alignItems: 'start' }}>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#CC785C', marginBottom: '12px' }}>What's next</p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', fontWeight: 400, color: 'var(--text-main)', lineHeight: 1.2 }}>Looking forward</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                This is <strong style={{ color: 'var(--text-main)' }}>v1.0</strong>. It's free, it works, and it probably has some bugs 😅 — which you can report directly from inside the app.
              </p>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                A <strong style={{ color: 'var(--text-main)' }}>Pro version</strong> is in the works, bringing AI-powered features: AI commit messages, commit author history fixes, multiple repo tabs, and more. The plan is a reasonable monthly subscription so API costs stay covered.
              </p>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-muted)' }}>
                We're actively improving Twig based on real user feedback. Every bug report, feature request, and suggestion helps shape the next version.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '100px 0' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 400, color: 'var(--text-main)', marginBottom: '16px', letterSpacing: '-1px' }}>
            What's the most annoying part<br />of <em style={{ fontStyle: 'italic', color: '#CC785C' }}>your</em> Git workflow?
          </h2>
          <p style={{ fontSize: '16px', color: 'var(--text-muted)', marginBottom: '40px' }}>
            If you use Twig, we'd genuinely love to hear from you.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact">
              <button className="primary-btn" style={{ padding: '14px 32px', fontSize: '15px' }}>Share your feedback</button>
            </Link>
            <Link to="/download">
              <button className="secondary-btn" style={{ padding: '14px 32px', fontSize: '15px' }}>Download Twig free</button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;

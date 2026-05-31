import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Terms = () => {
  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '120px', paddingBottom: '80px', minHeight: '60vh', maxWidth: '800px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Terms of Service</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '32px' }}>Last updated: May 31, 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', color: 'var(--text-secondary)' }}>
          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>1. Acceptance of Terms</h2>
            <p style={{ lineHeight: '1.6' }}>By downloading or using Twig ("the App"), you agree to these Terms of Service. If you do not agree, do not use the App.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>2. Description</h2>
            <p style={{ lineHeight: '1.6' }}>Twig is a free desktop Git client that runs entirely on your local machine. It interacts only with your local git repositories and your configured remote (e.g. GitHub).</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>3. No Warranty</h2>
            <p style={{ lineHeight: '1.6' }}>Twig is provided "as is" without warranty of any kind. Use it at your own risk. The developer is not responsible for any data loss, repository corruption, or damages arising from use of the App.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>4. Your Responsibility</h2>
            <p style={{ lineHeight: '1.6' }}>You are solely responsible for your git repositories and any actions performed through Twig including commits, pushes, merges, and deletions.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>5. Intellectual Property</h2>
            <p style={{ lineHeight: '1.6' }}>Twig and all its source code, design, and assets are the exclusive property of Dvij Joshi. You may not copy, modify, distribute, reverse engineer, or resell the App without explicit written permission.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>6. Updates and Availability</h2>
            <p style={{ lineHeight: '1.6' }}>The developer reserves the right to update, modify, or discontinue Twig at any time without notice.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>7. Governing Law</h2>
            <p style={{ lineHeight: '1.6' }}>These terms are governed by the laws of India.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>8. Contact</h2>
            <p style={{ lineHeight: '1.6' }}>For questions about these terms:</p>
            <ul style={{ listStyleType: 'none', padding: 0, marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Email: <a href="mailto:contactdvij@gmail.com" style={{ color: 'var(--primary)' }}>contactdvij@gmail.com</a></li>
              <li>GitHub: <a href="https://github.com/Dvij-Joshi" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>https://github.com/Dvij-Joshi</a></li>
              <li>LinkedIn: <a href="https://www.linkedin.com/in/dvijjoshi/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>https://www.linkedin.com/in/dvijjoshi/</a></li>
            </ul>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Terms;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer>
      <div className="footer-top">
        <div className="container footer-grid">
          {/* Col 1: Brand */}
          <div className="footer-brand">
            <div className="footer-logo">Twig</div>
            <p className="footer-tagline">Git, finally visual.</p>
            <p className="footer-desc">An enterprise-grade visual Git client built for professional developers.</p>
          </div>

          {/* Col 2: Links */}
          <div className="footer-links-col">
            <p className="footer-col-heading">Product</p>
            <a href="/#features">Features</a>
            <a href="/#pro">Twig Pro</a>
            <Link to="/about">About Us</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>

          {/* Col 3: Contact */}
          <div className="footer-links-col">
            <p className="footer-col-heading">Contact</p>
            <a href="https://github.com/Dvij-Joshi/Twig" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://github.com/Dvij-Joshi/Twig/issues" target="_blank" rel="noopener noreferrer">Report a Bug</a>
            <a href="#">Documentation</a>
            <Link to="/contact">Contact Us</Link>
          </div>

          {/* Col 4: CTA */}
          <div className="footer-cta-col">
            <p className="footer-col-heading">Get Twig</p>
            <p className="footer-cta-desc">Free for personal use. Available on Windows.</p>
            <button className="footer-download-btn" onClick={() => navigate('/download')}>Download for Windows</button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© 2026 Dvij Joshi. All rights reserved.</span>
          <span className="footer-built">Built by Dvij Joshi</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

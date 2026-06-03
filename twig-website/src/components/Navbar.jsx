import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <header>
      <div className="header-container">
        <Link to="/" className="header-logo" style={{textDecoration: 'none'}}>
          <img src="/logo.png" alt="Twig logo" className="header-logo-img" />
          <span className="logo">Twig</span>
        </Link>
        <nav className="nav-links">
          <a href="/#features">Features</a>
          <a href="/#pro">Pro</a>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <button className="primary-btn header-btn" onClick={() => navigate('/download')}>Download</button>
      </div>
    </header>
  );
};

export default Navbar;

import React, { useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Navbar />
      <div id="hero" style={{ flex: 1, paddingTop: '160px', paddingBottom: '80px' }}>
        <div className="hero-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
        </div>
        <div className="container" style={{ position: 'relative', zIndex: 2, maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '48px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '24px' }}>About Us</h1>
          
          <div style={{ background: '#FFFFFF', padding: '48px', borderRadius: '16px', border: '1px solid var(--outline)', boxShadow: '0 10px 40px rgba(0,0,0,0.03)' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>Our Story</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '32px' }}>
              Twig was born out of a simple frustration: Git is powerful, but its command-line interface can be intimidating and difficult to visualize. 
              As developers, we often found ourselves struggling to understand complex branch histories, resolve messy merge conflicts, or simply get a clear picture of what changed in a repository.
              <br /><br />
              We realized that while Git is the standard for version control, the tools we use to interact with it shouldn't hold us back. That's why we built Twig—a completely free, enterprise-grade visual Git client designed specifically for Windows.
            </p>

            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>Our Mission</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '32px' }}>
              Our mission is to make version control accessible, visual, and intuitive for everyone, from student developers to senior engineers. 
              We believe that you shouldn't need a terminal open at all times to understand your codebase. By providing a clean, distraction-free interface with real-time graphs and seamless branch management, Twig empowers you to focus on what you do best: writing great code.
            </p>

            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>The Team</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '0' }}>
              Twig is proudly developed by a passionate team of software engineers who love open-source and developer tooling. 
              We are constantly listening to our community, pushing updates, and building features that make developers' lives easier. 
              Whether you are working on a solo weekend project or an enterprise application, Twig is built for you.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;

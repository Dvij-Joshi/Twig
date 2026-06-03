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
            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>About Twig</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Twig started with a simple idea: Git should be powerful without feeling complicated.
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              While existing Git clients offer great functionality, many either overwhelm users with complexity or hide important workflows behind confusing interfaces. Twig was built to provide a clean, modern, and visual Git experience that helps developers focus on their code instead of fighting their tools.
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '32px' }}>
              Our goal is to make repository management intuitive, whether you're making your first commit or managing complex branches across multiple projects.
            </p>

            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>The Story Behind Twig</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              I built a desktop Git client because Git was slowing me down. Not because Git is bad, but because while building <em>NeuroCanopy</em> with my friend, we kept losing time on things that shouldn't have required so much mental effort: switching branches, understanding commit history, checking what actually changed, and staging files for commits.
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Every interruption broke our flow. So I started building a solution for myself. 
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '32px' }}>
              The funny thing is: I never planned to release it. It started as a tool to solve my own frustration, as most of my projects do. Then I realized that if I was facing this problem, other developers probably were too. So I polished it, added bug reporting, cleaned up the UI, and released it for free.
            </p>

            <h2 style={{ fontSize: '24px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', marginBottom: '16px' }}>Looking Forward</h2>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              We're actively improving Twig based on real user feedback. Every bug report, feature request, and suggestion helps shape the future of the product. This is v1.0. It's free, it works, and it probably has some bugs 😅—which you can report directly from inside the app!
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '16px' }}>
              This is just the beginning. As Twig grows, we aim to combine powerful Git workflows with intelligent features that help developers understand repositories, collaborate more effectively, and spend less time on repetitive tasks. A Pro version is currently in the works, bringing AI-powered features like AI commit messages, commit author history fixes, and multiple repo tabs.
            </p>
            <p style={{ fontSize: '16px', lineHeight: '1.6', color: 'var(--text-muted)', marginBottom: '0', fontWeight: '500' }}>
              If you use Twig, we'd genuinely love to hear from you. What's the most annoying part of your current Git workflow?
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;

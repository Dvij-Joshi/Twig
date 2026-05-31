import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Privacy = () => {
  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '120px', paddingBottom: '80px', minHeight: '60vh', maxWidth: '800px' }}>
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Privacy Policy</h1>
        <p style={{ color: 'var(--muted)', marginBottom: '32px' }}>Last updated: May 31, 2026</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', color: 'var(--text-secondary)' }}>
          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>1. Overview</h2>
            <p style={{ lineHeight: '1.6' }}>Dvij Joshi ("we", "us") operates the Twig desktop application and website at [your vercel URL]. This policy explains how we handle your data.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>2. Desktop Application</h2>
            <p style={{ lineHeight: '1.6' }}>Twig runs entirely on your local machine. It does not collect, transmit, or store any data from your git repositories, files, or activity. All git operations are performed locally.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>3. Website Data We Collect</h2>
            <p style={{ lineHeight: '1.6', marginBottom: '8px' }}>When you visit our website, we may collect:</p>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', lineHeight: '1.6', marginBottom: '16px' }}>
              <li>Email address (if you join the waitlist)</li>
              <li>Survey responses (features, pricing preference, role)</li>
              <li>Approximate download count (no personal data)</li>
              <li>Bug reports (title, affected screen, steps to reproduce, severity) — submitted manually by user</li>
              <li>Version check requests (app version number, timestamp) — to serve update notifications (No personal data is collected during version checks)</li>
            </ul>
            <p style={{ lineHeight: '1.6' }}>We do NOT collect passwords, payment information, or any sensitive personal data.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>4. How We Use Your Data</h2>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', lineHeight: '1.6' }}>
              <li>Waitlist emails: to notify you when Twig Pro launches</li>
              <li>Survey responses: to understand user needs and pricing for Twig Pro</li>
              <li>Bug reports: used solely to identify and fix issues in the App. Never shared publicly.</li>
              <li>Version check data: used only to deliver update notifications.</li>
              <li>We never sell your data to third parties</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>5. Data Storage</h2>
            <p style={{ lineHeight: '1.6' }}>Your data is stored securely on MongoDB Atlas (AWS Mumbai region). We take reasonable measures to protect your data.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>6. Cookies and Advertising</h2>
            <p style={{ lineHeight: '1.6', marginBottom: '8px' }}>Our website uses Google AdSense to display advertisements. Google may use cookies to show relevant ads based on your browsing. You can opt out at: <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>https://adssettings.google.com</a></p>
            <p style={{ lineHeight: '1.6' }}>For more information on Google's privacy practices: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>https://policies.google.com/privacy</a></p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>7. Third Party Services</h2>
            <p style={{ lineHeight: '1.6', marginBottom: '8px' }}>We use the following third party services:</p>
            <ul style={{ listStyleType: 'disc', paddingLeft: '20px', lineHeight: '1.6' }}>
              <li>MongoDB Atlas (database)</li>
              <li>Render (backend hosting)</li>
              <li>Vercel (website hosting)</li>
              <li>Google AdSense (advertising)</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>8. Your Rights</h2>
            <p style={{ lineHeight: '1.6' }}>You may request deletion of your data at any time by contacting us. We will remove your email and survey response within 7 days.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>9. Children's Privacy</h2>
            <p style={{ lineHeight: '1.6' }}>Twig is not directed at children under 13. We do not knowingly collect data from children.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>10. Changes to This Policy</h2>
            <p style={{ lineHeight: '1.6' }}>We may update this policy. Changes will be posted on this page with an updated date.</p>
          </section>

          <section>
            <h2 style={{ fontSize: '20px', color: 'var(--text)', marginBottom: '8px' }}>11. Contact</h2>
            <p style={{ lineHeight: '1.6' }}>For privacy questions or data deletion requests:</p>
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

export default Privacy;

import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Question',
    message: '',
    agreedToPolicies: false,
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch('https://twig-server.onrender.com/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Submission failed');
      setStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: 'General Question',
        message: '',
        agreedToPolicies: false,
      });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <>
      <Navbar />
      <div className="container contact-page">
        <div className="contact-grid">
          
          {/* Left Side: Contact Info */}
          <div className="contact-info">
            <h1>Get in Touch</h1>
            <p className="contact-subtitle">
              Have a question, feedback, or just want to say hi? I'd love to hear from you.
            </p>

            <div className="contact-methods">
              <div className="contact-method">
                <h3>📧 Email</h3>
                <a href="mailto:contactdvij@gmail.com">contactdvij@gmail.com</a>
                <span className="contact-hint">(click to open mail client)</span>
              </div>

              <div className="contact-method">
                <h3>💼 LinkedIn</h3>
                <a href="https://linkedin.com/in/dvijjoshi" target="_blank" rel="noopener noreferrer">linkedin.com/in/dvijjoshi</a>
                <span className="contact-hint">(click to open)</span>
              </div>

              <div className="contact-method">
                <h3>🐙 GitHub</h3>
                <a href="https://github.com/Dvij-Joshi" target="_blank" rel="noopener noreferrer">github.com/Dvij-Joshi</a>
                <span className="contact-hint">(click to open)</span>
              </div>

              <div className="contact-method bug-method">
                <h3>🐛 Found a bug?</h3>
                <p>Use the bug report feature inside Twig directly for faster response.</p>
              </div>

              <div className="contact-method time-method">
                <h3>⏱ Response time</h3>
                <p>I usually respond within 24-48 hours.</p>
              </div>
            </div>
          </div>

          {/* Right Side: Contact Form */}
          <div className="contact-form-container">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Name (required)</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email (required)</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required>
                  <option value="General Question">General Question</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Business Inquiry">Business Inquiry</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="message">Message (required)</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="How can I help you?"
                ></textarea>
              </div>

              <div className="form-checkbox">
                <label>
                  <input
                    type="checkbox"
                    name="agreedToPolicies"
                    checked={formData.agreedToPolicies}
                    onChange={handleChange}
                    required
                  />
                  <span>
                    I agree to the <a href="/terms" target="_blank">Terms of Service</a> and <a href="/privacy" target="_blank">Privacy Policy</a>
                  </span>
                </label>
              </div>

              <button type="submit" className="primary-btn submit-btn" disabled={status === 'loading' || !formData.agreedToPolicies}>
                {status === 'loading' ? 'Sending...' : 'Send Message →'}
              </button>

              {status === 'success' && <p className="status-message success">Message sent successfully!</p>}
              {status === 'error' && <p className="status-message error">Something went wrong. Please try again.</p>}
            </form>
          </div>
          
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Contact;
